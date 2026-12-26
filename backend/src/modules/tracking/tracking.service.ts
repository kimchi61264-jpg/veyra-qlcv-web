import {
  CapDoCongViec,
  LoaiDoiTuongDinhKem,
  LoaiVanDe,
  NguonPhatHien,
  Prisma,
  TrangThaiCongViec,
  TrangThaiDuyetTienDo,
  TrangThaiNhanViec,
  TrangThaiYeuCau,
  VaiTroHeThong,
  VaiTroTrongTask
} from '@prisma/client';
import { prisma } from '../../config/prisma';
import { domainEvents } from '../../events/domainEvents';
import { AppError } from '../../utils/apiResponse';
import { trackingRepository } from './tracking.repository';
import { genCode, writeAuditLog } from '../../utils/auditLog';

/**
 * Cuộn tiến độ theo trọng số giờ (BR-13) và đồng bộ trạng thái Phiếu yêu cầu / Dự án
 */
async function rollupHierarchyProgress(tx: Prisma.TransactionClient, maCongViecChanged: string) {
  const current = await tx.congViec.findUnique({ where: { ma_cong_viec: maCongViecChanged } });
  if (!current) return;

  // 1. Cuộn lên Task cha nếu là Subtask
  let parentId = current.ma_cong_viec_cha;
  let guard = 0;
  while (parentId && guard < 10) {
    const children = await tx.congViec.findMany({
      where: { ma_cong_viec_cha: parentId, deleted_at: null, trang_thai: { not: TrangThaiCongViec.DA_HUY } }
    });
    if (children.length > 0) {
      let totalW = 0;
      let doneW = 0;
      for (const ch of children) {
        const w = Math.max(1, ch.gio_du_kien_kh);
        totalW += w;
        doneW += w * Math.min(100, Math.max(0, ch.phan_tram_hoan_thanh));
      }
      const avgPct = Math.round((doneW / totalW) * 10) / 10;
      const parent = await tx.congViec.update({
        where: { ma_cong_viec: parentId },
        data: { phan_tram_hoan_thanh: avgPct }
      });
      parentId = parent.ma_cong_viec_cha;
    } else {
      break;
    }
    guard++;
  }

  // 2. Đồng bộ trạng thái Phiếu yêu cầu gốc
  if (current.ma_yeu_cau) {
    const reqTasks = await tx.congViec.findMany({
      where: { ma_yeu_cau: current.ma_yeu_cau, deleted_at: null, trang_thai: { not: TrangThaiCongViec.DA_HUY } }
    });
    if (reqTasks.length > 0) {
      const allDone = reqTasks.every((t) => t.trang_thai === TrangThaiCongViec.HOAN_THANH);
      await tx.yeuCauCongViec.update({
        where: { ma_yeu_cau: current.ma_yeu_cau },
        data: { trang_thai: allDone ? TrangThaiYeuCau.HOAN_THANH : TrangThaiYeuCau.DANG_TRIEN_KHAI }
      });
    }
  }

  // 3. Đồng bộ tiến độ Dự án
  if (current.ma_du_an) {
    const projTasks = await tx.congViec.findMany({
      where: {
        ma_du_an: current.ma_du_an,
        ma_cong_viec_cha: null,
        cap_do: { not: CapDoCongViec.MILESTONE },
        deleted_at: null,
        trang_thai: { not: TrangThaiCongViec.DA_HUY }
      }
    });
    if (projTasks.length > 0) {
      const avgProj =
        Math.round(
          (projTasks.reduce((acc, t) => acc + t.phan_tram_hoan_thanh, 0) / projTasks.length) * 10
        ) / 10;
      const allProjDone = projTasks.every((t) => t.trang_thai === TrangThaiCongViec.HOAN_THANH);
      await tx.duAn.update({
        where: { ma_du_an: current.ma_du_an },
        data: {
          tien_do_phan_tram: avgProj,
          trang_thai: allProjDone ? 'HOAN_THANH' : 'DANG_TRIEN_KHAI'
        }
      });
    }
  }
}

export async function updateTaskProgress(
  actor: { ma_nguoi_dung: string; vai_tro_he_thong: VaiTroHeThong },
  input: {
    ma_cong_viec: string;
    phan_tram_moi: number;
    so_gio_thuc_te: number;
    noi_dung_ket_qua: string;
    link_minh_chung?: string | null;
    de_nghi_nghiem_thu: boolean;
  }
) {
  const task = await prisma.congViec.findFirst({
    where: { ma_cong_viec: input.ma_cong_viec, deleted_at: null },
    include: {
      subtasks: { where: { deleted_at: null, trang_thai: { not: TrangThaiCongViec.DA_HUY } } },
      phan_congs: {
        where: {
          deleted_at: null,
          trang_thai_nhan_viec: { notIn: [TrangThaiNhanViec.DA_CHUYEN_GIAO, TrangThaiNhanViec.DA_THU_HOI] }
        }
      }
    }
  });

  if (!task) throw new AppError('Công việc không tồn tại.', 404, 'TASK_NOT_FOUND');
  if (task.trang_thai === TrangThaiCongViec.HOAN_THANH || task.trang_thai === TrangThaiCongViec.DA_HUY) {
    throw new AppError(`Công việc đã ở trạng thái [${task.trang_thai}], không thể cập nhật.`, 400, 'TASK_CLOSED');
  }

  const hasMain = task.phan_congs.some((p) => p.vai_tro_trong_task === VaiTroTrongTask.PHU_TRACH_CHINH);
  if (!hasMain) {
    throw new AppError('Vi phạm BR-11: Công việc chưa có Người phụ trách chính.', 400, 'NO_MAIN_ASSIGNEE');
  }

  if (actor.vai_tro_he_thong === VaiTroHeThong.NHAN_VIEN) {
    const isAssigned = task.phan_congs.some((p) => p.ma_nguoi_dung === actor.ma_nguoi_dung);
    if (!isAssigned) {
      throw new AppError('Bạn không nằm trong danh sách phân công của công việc này.', 403, 'FORBIDDEN');
    }
  }

  const submitForReview = input.de_nghi_nghiem_thu || input.phan_tram_moi === 100;

  // Chặn hoàn thành Task cha khi Subtask chưa xong (BR-13)
  if (task.subtasks.length > 0 && submitForReview) {
    const unfinished = task.subtasks.find((s) => s.trang_thai !== TrangThaiCongViec.HOAN_THANH);
    if (unfinished) {
      throw new AppError(
        `Vi phạm BR-13: Vẫn còn Subtask [${unfinished.ma_cong_viec}] chưa hoàn thành.`,
        400,
        'SUBTASKS_INCOMPLETE'
      );
    }
  }

  // Chặn hoàn thành thiếu căn cứ (BR-11)
  if (submitForReview) {
    const existingAttachment = await prisma.tepDinhKem.findFirst({
      where: { loai_doi_tuong: LoaiDoiTuongDinhKem.CONG_VIEC, ma_doi_tuong: task.ma_cong_viec, deleted_at: null }
    });
    if (!input.link_minh_chung?.trim() && !existingAttachment) {
      throw new AppError(
        'Vi phạm BR-11: Khi đạt 100% / Đề nghị nghiệm thu, bắt buộc phải có Link hoặc Tệp minh chứng sản phẩm.',
        400,
        'EVIDENCE_REQUIRED'
      );
    }
  }

  const nextStatus = submitForReview ? TrangThaiCongViec.CHO_KIEM_DUYET : TrangThaiCongViec.DANG_THUC_HIEN;
  const ma_cap_nhat = genCode('CN');

  const logEntry = await prisma.$transaction(async (tx) => {
    const entry = await tx.nhatKyTienDo.create({
      data: {
        ma_cap_nhat,
        ma_cong_viec: task.ma_cong_viec,
        ma_nguoi_cap_nhat: actor.ma_nguoi_dung,
        phan_tram_moi: input.phan_tram_moi,
        so_gio_thuc_te: input.so_gio_thuc_te,
        noi_dung_ket_qua: input.noi_dung_ket_qua,
        de_nghi_nghiem_thu: submitForReview,
        trang_thai_duyet: submitForReview ? TrangThaiDuyetTienDo.CHO_DUYET : TrangThaiDuyetTienDo.GHI_NHAN
      }
    });

    if (input.link_minh_chung?.trim()) {
      await tx.tepDinhKem.create({
        data: {
          ma_tep: genCode('TEP'),
          loai_doi_tuong: LoaiDoiTuongDinhKem.TIEN_DO,
          ma_doi_tuong: ma_cap_nhat,
          ten_tep: 'Minh chứng kết quả công việc',
          duong_dan_url: input.link_minh_chung.trim(),
          loai_mime: 'text/uri-list',
          kich_thuoc_kb: 0,
          ma_nguoi_tai_len: actor.ma_nguoi_dung
        }
      });
    }

    await tx.congViec.update({
      where: { ma_cong_viec: task.ma_cong_viec },
      data: {
        ...(task.subtasks.length === 0 ? { phan_tram_hoan_thanh: input.phan_tram_moi } : {}),
        tong_gio_thuc_te: { increment: input.so_gio_thuc_te },
        ngay_bat_dau_tt: task.ngay_bat_dau_tt ?? new Date(),
        trang_thai: nextStatus,
        ...(submitForReview ? { ket_qua_nghiem_thu: 'CHO_KIEM_DUYET' } : {})
      }
    });

    await rollupHierarchyProgress(tx, task.ma_cong_viec);
    return entry;
  });

  await writeAuditLog({
    ma_nguoi_dung: actor.ma_nguoi_dung,
    vai_tro: actor.vai_tro_he_thong,
    hanh_dong: submitForReview ? 'Nộp kết quả Chờ kiểm duyệt (UC-04.1)' : `Cập nhật tiến độ ${input.phan_tram_moi}%`,
    bang_tac_dong: 'nhat_ky_tien_do',
    ma_ban_ghi: ma_cap_nhat
  });

  domainEvents.emitTaskUpdated(input.ma_cong_viec, nextStatus);

  return { logEntry, trang_thai_cong_viec: nextStatus };
}

export async function reviewTaskCompletion(
  actor: { ma_nguoi_dung: string; vai_tro_he_thong: VaiTroHeThong },
  ma_cong_viec: string,
  input: { ket_qua_duyet: 'DAT' | 'CHUA_DAT'; nhan_xet_duyet?: string; phan_tram_dieu_chinh?: number }
) {
  if (input.ket_qua_duyet === 'CHUA_DAT' && !input.nhan_xet_duyet?.trim()) {
    throw new AppError('Bắt buộc nhập nhận xét lý do khi đánh giá CHƯA ĐẠT (BR-12).', 400, 'REVIEW_NOTE_REQUIRED');
  }

  const task = await prisma.congViec.findFirst({
    where: { ma_cong_viec, deleted_at: null },
    include: {
      subtasks: { where: { deleted_at: null, trang_thai: { not: TrangThaiCongViec.DA_HUY } } },
      phan_congs: {
        where: {
          deleted_at: null,
          trang_thai_nhan_viec: { notIn: [TrangThaiNhanViec.DA_CHUYEN_GIAO, TrangThaiNhanViec.DA_THU_HOI] }
        }
      }
    }
  });
  if (!task) throw new AppError('Không tìm thấy công việc.', 404, 'TASK_NOT_FOUND');

  // Kiểm tra quyền nghiệm thu (BR-12)
  const isManager =
    actor.vai_tro_he_thong === VaiTroHeThong.ADMIN ||
    actor.vai_tro_he_thong === VaiTroHeThong.GIAM_DOC ||
    actor.vai_tro_he_thong === VaiTroHeThong.TRUONG_PHONG;
  const isTaskReviewer = task.phan_congs.some(
    (p) =>
      p.ma_nguoi_dung === actor.ma_nguoi_dung &&
      (p.vai_tro_trong_task === VaiTroTrongTask.KIEM_DUYET || p.vai_tro_trong_task === VaiTroTrongTask.PHE_DUYET)
  );

  if (!isManager && !isTaskReviewer) {
    throw new AppError('Vi phạm BR-12: Bạn không có quyền nghiệm thu công việc này.', 403, 'FORBIDDEN');
  }

  if (input.ket_qua_duyet === 'DAT' && task.subtasks.some((s) => s.trang_thai !== TrangThaiCongViec.HOAN_THANH)) {
    throw new AppError('Vi phạm BR-13: Không thể duyệt ĐẠT Task cha khi còn Subtask chưa Hoàn thành.', 400, 'SUBTASKS_INCOMPLETE');
  }

  const updated = await prisma.$transaction(async (tx) => {
    const latestLog = await tx.nhatKyTienDo.findFirst({
      where: { ma_cong_viec },
      orderBy: { thoi_gian_cap_nhat: 'desc' }
    });
    if (latestLog) {
      await tx.nhatKyTienDo.update({
        where: { ma_cap_nhat: latestLog.ma_cap_nhat },
        data: {
          ma_nguoi_duyet: actor.ma_nguoi_dung,
          trang_thai_duyet: input.ket_qua_duyet === 'DAT' ? TrangThaiDuyetTienDo.DAT : TrangThaiDuyetTienDo.CHUA_DAT,
          nhan_xet_duyet: input.nhan_xet_duyet ?? 'Đạt yêu cầu',
          thoi_gian_duyet: new Date()
        }
      });
    }

    const resTask = await tx.congViec.update({
      where: { ma_cong_viec },
      data:
        input.ket_qua_duyet === 'DAT'
          ? {
              phan_tram_hoan_thanh: 100,
              ngay_hoan_thanh_tt: new Date(),
              trang_thai: TrangThaiCongViec.HOAN_THANH,
              ket_qua_nghiem_thu: 'DAT'
            }
          : {
              phan_tram_hoan_thanh: input.phan_tram_dieu_chinh ?? 80,
              trang_thai: TrangThaiCongViec.YEU_CAU_LAM_LAI,
              ket_qua_nghiem_thu: 'CHUA_DAT'
            }
    });

    if (input.ket_qua_duyet === 'CHUA_DAT') {
      const mainAssignee = task.phan_congs.find((p) => p.vai_tro_trong_task === VaiTroTrongTask.PHU_TRACH_CHINH);
      await tx.vanDeDieuPhoi.create({
        data: {
          ma_dieu_phoi: genCode('DP'),
          nguon_phat_hien: NguonPhatHien.QUAN_LY,
          ma_cong_viec,
          ma_nguoi_lien_quan: mainAssignee?.ma_nguoi_dung ?? null,
          loai_van_de: LoaiVanDe.CHUA_DAT,
          muc_do_anh_huong: 'CAO',
          mo_ta_nguyen_nhan: `Nghiệm thu chưa đạt: ${input.nhan_xet_duyet}`,
          phuong_an_dieu_phoi: 'Yêu cầu chỉnh sửa / Làm lại'
        }
      });
    }

    await rollupHierarchyProgress(tx, ma_cong_viec);
    return resTask;
  });

  await writeAuditLog({
    ma_nguoi_dung: actor.ma_nguoi_dung,
    vai_tro: actor.vai_tro_he_thong,
    hanh_dong: `Nghiệm thu kết quả -> ${input.ket_qua_duyet} (UC-04.4)`,
    bang_tac_dong: 'cong_viec',
    ma_ban_ghi: ma_cong_viec
  });

  return updated;
}

export async function reportIssue(
  actor: { ma_nguoi_dung: string; vai_tro_he_thong: VaiTroHeThong },
  input: {
    ma_cong_viec: string;
    loai_van_de: LoaiVanDe;
    muc_do_anh_huong: string;
    mo_ta_nguyen_nhan: string;
  }
) {
  const task = await prisma.congViec.findFirst({ where: { ma_cong_viec: input.ma_cong_viec, deleted_at: null } });
  if (!task) throw new AppError('Công việc không tồn tại.', 404, 'TASK_NOT_FOUND');

  const issue = await prisma.vanDeDieuPhoi.create({
    data: {
      ma_dieu_phoi: genCode('DP'),
      nguon_phat_hien:
        actor.vai_tro_he_thong === VaiTroHeThong.NHAN_VIEN ? NguonPhatHien.NHAN_VIEN : NguonPhatHien.QUAN_LY,
      ma_cong_viec: input.ma_cong_viec,
      ma_nguoi_lien_quan: actor.ma_nguoi_dung,
      loai_van_de: input.loai_van_de,
      muc_do_anh_huong: input.muc_do_anh_huong,
      mo_ta_nguyen_nhan: input.mo_ta_nguyen_nhan
    }
  });

  await writeAuditLog({
    ma_nguoi_dung: actor.ma_nguoi_dung,
    vai_tro: actor.vai_tro_he_thong,
    hanh_dong: `Báo cáo vấn đề phát sinh [${input.loai_van_de}] (UC-04.6)`,
    bang_tac_dong: 'van_de_dieu_phoi',
    ma_ban_ghi: issue.ma_dieu_phoi
  });

  return issue;
}

export async function listProgressHistory(ma_cong_viec: string) {
  return trackingRepository.findProgressHistory(ma_cong_viec);
}

export async function listTaskComments(ma_cong_viec: string) {
  return trackingRepository.findTaskComments(ma_cong_viec);
}

export async function addTaskComment(
  actor: { ma_nguoi_dung: string; vai_tro_he_thong: VaiTroHeThong },
  input: { ma_cong_viec: string; noi_dung: string }
) {
  const task = await trackingRepository.findTaskExists(input.ma_cong_viec);
  if (!task) {
    throw new AppError('Không tìm thấy công việc để bình luận.', 404, 'TASK_NOT_FOUND');
  }

  const comment = await trackingRepository.insertTaskComment({
    ma_binh_luan: genCode('BL'),
    ma_cong_viec: input.ma_cong_viec,
    ma_nguoi_dung: actor.ma_nguoi_dung,
    noi_dung: input.noi_dung
  });

  domainEvents.emitTaskComment(comment);
  return comment;
}
