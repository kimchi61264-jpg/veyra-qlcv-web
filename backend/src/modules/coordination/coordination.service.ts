import {
  CapDoCongViec,
  HinhThucGiao,
  LoaiVanDe,
  NguonPhatHien,
  TrangThaiCongViec,
  TrangThaiDieuPhoi,
  TrangThaiNhanViec,
  VaiTroHeThong,
  VaiTroTrongTask
} from '@prisma/client';
import { prisma } from '../../config/prisma';
import { domainEvents } from '../../events/domainEvents';
import { AppError } from '../../utils/apiResponse';
import { genCode } from '../../utils/auditLog';
import { formatIsoDate, toDateOnly } from '../../utils/workingDays';
import { coordinationRepository } from './coordination.repository';

export async function listCoordinationIssues() {
  return coordinationRepository.findAllIssues();
}

export async function executeCoordination(
  actor: { ma_nguoi_dung: string; vai_tro_he_thong: VaiTroHeThong },
  input: {
    ma_dieu_phoi?: string | null;
    ma_cong_viec: string;
    loai_van_de: LoaiVanDe;
    danh_gia_deadline: string;
    phuong_an_dieu_phoi:
      | 'GUI_NHAC_VIEC'
      | 'YEU_CAU_LAM_LAI'
      | 'DIEU_CHINH_DEADLINE'
      | 'DOI_NHAN_SU'
      | 'BO_SUNG_NGUON_LUC'
      | 'PHAN_CHIA_LAI_CONG_VIEC';
    mo_ta_nguyen_nhan: string;
    han_khac_phuc?: string | null;
    new_deadline?: string | null;
    new_ma_nguoi_dung?: string | null;
    split_hours?: number;
    subtask_title?: string | null;
  }
) {
  const task = await prisma.congViec.findFirst({
    where: { ma_cong_viec: input.ma_cong_viec, deleted_at: null },
    include: {
      phan_congs: {
        where: {
          deleted_at: null,
          trang_thai_nhan_viec: { notIn: [TrangThaiNhanViec.DA_CHUYEN_GIAO, TrangThaiNhanViec.DA_THU_HOI] }
        }
      }
    }
  });
  if (!task) throw new AppError('Không tìm thấy công việc.', 404, 'TASK_NOT_FOUND');

  const mainPC = task.phan_congs.find((p) => p.vai_tro_trong_task === VaiTroTrongTask.PHU_TRACH_CHINH);
  let giaTriCu = '';
  let giaTriMoi = '';

  const issueRecord = await prisma.$transaction(async (tx) => {
    if (input.phuong_an_dieu_phoi === 'GUI_NHAC_VIEC') {
      giaTriCu = `Trạng thái: ${task.trang_thai} (${task.phan_tram_hoan_thanh}%)`;
      giaTriMoi = 'Đã phát lệnh nhắc việc & đôn đốc tiến độ';
    } else if (input.phuong_an_dieu_phoi === 'YEU_CAU_LAM_LAI') {
      giaTriCu = `Trạng thái: ${task.trang_thai}`;
      giaTriMoi = 'Trạng thái: YEU_CAU_LAM_LAI';
      await tx.congViec.update({
        where: { ma_cong_viec: task.ma_cong_viec },
        data: { trang_thai: TrangThaiCongViec.YEU_CAU_LAM_LAI, ket_qua_nghiem_thu: 'CHUA_DAT' }
      });
    } else if (input.phuong_an_dieu_phoi === 'DIEU_CHINH_DEADLINE') {
      if (!input.new_deadline) throw new AppError('Vui lòng chọn Deadline mới.', 400, 'DEADLINE_REQUIRED');
      const newDL = toDateOnly(input.new_deadline);
      if (newDL < toDateOnly(task.ngay_bat_dau_kh)) {
        throw new AppError('Deadline mới không được nhỏ hơn Ngày bắt đầu.', 400, 'INVALID_DEADLINE');
      }
      giaTriCu = `Deadline cũ: ${formatIsoDate(task.deadline)}`;
      giaTriMoi = `Deadline mới: ${formatIsoDate(newDL)}`;
      await tx.congViec.update({
        where: { ma_cong_viec: task.ma_cong_viec },
        data: { deadline: newDL }
      });
      if (mainPC) {
        await tx.phanCong.update({ where: { ma_phan_cong: mainPC.ma_phan_cong }, data: { den_ngay: newDL } });
      }
    } else if (input.phuong_an_dieu_phoi === 'DOI_NHAN_SU') {
      if (!input.new_ma_nguoi_dung) throw new AppError('Vui lòng chọn nhân sự thay thế.', 400, 'STAFF_REQUIRED');
      const targetStaff = await tx.nguoiDung.findUnique({ where: { ma_nguoi_dung: input.new_ma_nguoi_dung } });
      if (!targetStaff) throw new AppError('Nhân sự thay thế không tồn tại.', 404, 'STAFF_NOT_FOUND');

      giaTriCu = mainPC ? `Phụ trách cũ: ${mainPC.ma_nguoi_dung}` : 'Chưa có phụ trách chính';
      giaTriMoi = `Phụ trách mới: ${targetStaff.ho_ten} (${targetStaff.ma_nguoi_dung})`;

      if (mainPC) {
        await tx.phanCong.update({
          where: { ma_phan_cong: mainPC.ma_phan_cong },
          data: {
            trang_thai_nhan_viec: TrangThaiNhanViec.DA_CHUYEN_GIAO,
            ma_nguoi_thay_the: targetStaff.ma_nguoi_dung,
            ly_do_chuyen_giao: input.mo_ta_nguyen_nhan
          }
        });
      }
      await tx.phanCong.create({
        data: {
          ma_phan_cong: genCode('PC'),
          ma_cong_viec: task.ma_cong_viec,
          hinh_thuc_giao: HinhThucGiao.CA_NHAN,
          ma_phong_ban: targetStaff.ma_phong_ban,
          ma_nguoi_dung: targetStaff.ma_nguoi_dung,
          vai_tro_trong_task: VaiTroTrongTask.PHU_TRACH_CHINH,
          trach_nhiem_cu_the: `Tiếp nhận điều phối: ${input.mo_ta_nguyen_nhan}`,
          gio_phan_bo: mainPC?.gio_phan_bo ?? task.gio_du_kien_kh,
          tu_ngay: toDateOnly(new Date()),
          den_ngay: task.deadline,
          ma_nguoi_giao: actor.ma_nguoi_dung
        }
      });
    } else if (input.phuong_an_dieu_phoi === 'BO_SUNG_NGUON_LUC') {
      if (!input.new_ma_nguoi_dung) throw new AppError('Vui lòng chọn nhân sự bổ sung.', 400, 'STAFF_REQUIRED');
      const helper = await tx.nguoiDung.findUnique({ where: { ma_nguoi_dung: input.new_ma_nguoi_dung } });
      if (!helper) throw new AppError('Nhân sự bổ sung không tồn tại.', 404, 'STAFF_NOT_FOUND');

      const shareH = input.split_hours ?? 8;
      if (mainPC && mainPC.gio_phan_bo > shareH) {
        await tx.phanCong.update({
          where: { ma_phan_cong: mainPC.ma_phan_cong },
          data: { gio_phan_bo: mainPC.gio_phan_bo - shareH }
        });
      }
      await tx.phanCong.create({
        data: {
          ma_phan_cong: genCode('PC'),
          ma_cong_viec: task.ma_cong_viec,
          hinh_thuc_giao: HinhThucGiao.CA_NHAN,
          ma_phong_ban: helper.ma_phong_ban,
          ma_nguoi_dung: helper.ma_nguoi_dung,
          vai_tro_trong_task: VaiTroTrongTask.PHOI_HOP,
          trach_nhiem_cu_the: `Bổ sung hỗ trợ san sẻ tải: ${input.mo_ta_nguyen_nhan}`,
          gio_phan_bo: shareH,
          tu_ngay: toDateOnly(new Date()),
          den_ngay: task.deadline,
          ma_nguoi_giao: actor.ma_nguoi_dung
        }
      });
      giaTriCu = `${mainPC?.ma_nguoi_dung ?? 'Hiện tại'} (${mainPC?.gio_phan_bo ?? task.gio_du_kien_kh}h)`;
      giaTriMoi = `Bổ sung ${helper.ho_ten} gánh ${shareH}h`;
    } else if (input.phuong_an_dieu_phoi === 'PHAN_CHIA_LAI_CONG_VIEC') {
      if (!input.subtask_title || !input.new_ma_nguoi_dung) {
        throw new AppError('Vui lòng nhập Tên việc tách ra và Nhân sự tiếp nhận.', 400, 'SPLIT_INFO_REQUIRED');
      }
      const subStaff = await tx.nguoiDung.findUnique({ where: { ma_nguoi_dung: input.new_ma_nguoi_dung } });
      if (!subStaff) throw new AppError('Nhân sự nhận việc tách ra không tồn tại.', 404, 'STAFF_NOT_FOUND');

      const splitH = input.split_hours ?? 8;
      if (task.gio_du_kien_kh > splitH) {
        await tx.congViec.update({
          where: { ma_cong_viec: task.ma_cong_viec },
          data: { gio_du_kien_kh: task.gio_du_kien_kh - splitH }
        });
      }
      if (mainPC && mainPC.gio_phan_bo > splitH) {
        await tx.phanCong.update({
          where: { ma_phan_cong: mainPC.ma_phan_cong },
          data: { gio_phan_bo: mainPC.gio_phan_bo - splitH }
        });
      }

      const splitCode = genCode('CV');
      const startSplit = toDateOnly(new Date());
      const dlSplit = task.deadline < startSplit ? startSplit : task.deadline;
      await tx.congViec.create({
        data: {
          ma_cong_viec: splitCode,
          ma_yeu_cau: task.ma_yeu_cau,
          ma_du_an: task.ma_du_an,
          giai_doan: task.giai_doan,
          cap_do: CapDoCongViec.TASK,
          ten_cong_viec: input.subtask_title,
          ma_loai: task.ma_loai,
          phan_loai: task.phan_loai,
          muc_do_uu_tien: task.muc_do_uu_tien,
          ngay_bat_dau_kh: startSplit,
          duration_ngay: 2,
          ngay_ket_thuc_kh: dlSplit,
          deadline: dlSplit,
          gio_du_kien_kh: splitH,
          trang_thai: TrangThaiCongViec.DA_GIAO,
          ma_nguoi_tao: actor.ma_nguoi_dung
        }
      });

      await tx.phanCong.create({
        data: {
          ma_phan_cong: genCode('PC'),
          ma_cong_viec: splitCode,
          hinh_thuc_giao: HinhThucGiao.CA_NHAN,
          ma_phong_ban: subStaff.ma_phong_ban,
          ma_nguoi_dung: subStaff.ma_nguoi_dung,
          vai_tro_trong_task: VaiTroTrongTask.PHU_TRACH_CHINH,
          trach_nhiem_cu_the: `Tách từ ${task.ma_cong_viec}: ${input.subtask_title}`,
          gio_phan_bo: splitH,
          tu_ngay: startSplit,
          den_ngay: dlSplit,
          ma_nguoi_giao: actor.ma_nguoi_dung
        }
      });
      giaTriCu = `${task.ma_cong_viec} (${task.gio_du_kien_kh}h)`;
      giaTriMoi = `Tách việc mới ${splitCode} (${splitH}h) giao cho ${subStaff.ho_ten}`;
    }

    // BR-15: Khôi phục việc tạm dừng quay lại luồng theo dõi
    if (task.trang_thai === TrangThaiCongViec.TAM_DUNG && input.phuong_an_dieu_phoi !== 'YEU_CAU_LAM_LAI') {
      await tx.congViec.update({
        where: { ma_cong_viec: task.ma_cong_viec },
        data: { trang_thai: TrangThaiCongViec.DANG_THUC_HIEN }
      });
    }

    const hanKP = input.han_khac_phuc ? toDateOnly(input.han_khac_phuc) : toDateOnly(new Date());

    if (input.ma_dieu_phoi) {
      return tx.vanDeDieuPhoi.update({
        where: { ma_dieu_phoi: input.ma_dieu_phoi },
        data: {
          mo_ta_nguyen_nhan: input.mo_ta_nguyen_nhan,
          danh_gia_deadline: input.danh_gia_deadline,
          phuong_an_dieu_phoi: input.phuong_an_dieu_phoi,
          gia_tri_cu: giaTriCu,
          gia_tri_moi: giaTriMoi,
          ma_nguoi_dieu_phoi: actor.ma_nguoi_dung,
          han_khac_phuc: hanKP,
          trang_thai: TrangThaiDieuPhoi.DANG_KHAC_PHUC
        }
      });
    }

    return tx.vanDeDieuPhoi.create({
      data: {
        ma_dieu_phoi: genCode('DP'),
        nguon_phat_hien: NguonPhatHien.QUAN_LY,
        ma_cong_viec: task.ma_cong_viec,
        ma_nguoi_lien_quan: mainPC?.ma_nguoi_dung ?? null,
        loai_van_de: input.loai_van_de,
        muc_do_anh_huong: 'CAO',
        mo_ta_nguyen_nhan: input.mo_ta_nguyen_nhan,
        danh_gia_deadline: input.danh_gia_deadline,
        phuong_an_dieu_phoi: input.phuong_an_dieu_phoi,
        gia_tri_cu: giaTriCu,
        gia_tri_moi: giaTriMoi,
        ma_nguoi_dieu_phoi: actor.ma_nguoi_dung,
        han_khac_phuc: hanKP,
        trang_thai: TrangThaiDieuPhoi.DANG_KHAC_PHUC
      }
    });
  });

  await domainEvents.recordAudit({
    ma_nguoi_dung: actor.ma_nguoi_dung,
    vai_tro: actor.vai_tro_he_thong,
    hanh_dong: `Điều phối [${input.phuong_an_dieu_phoi}] (UC-05)`,
    bang_tac_dong: 'van_de_dieu_phoi',
    ma_ban_ghi: issueRecord.ma_dieu_phoi,
    du_lieu_cu: { gia_tri_cu: giaTriCu },
    du_lieu_moi: { gia_tri_moi: giaTriMoi }
  });
  domainEvents.emitDashboardUpdated({ ma_dieu_phoi: issueRecord.ma_dieu_phoi });

  return issueRecord;
}

export async function closeCoordinationIssue(
  actor: { ma_nguoi_dung: string; vai_tro_he_thong: VaiTroHeThong },
  ma_dieu_phoi: string,
  ket_qua_khac_phuc: string
) {
  const existing = await coordinationRepository.findIssueById(ma_dieu_phoi);
  if (!existing) throw new AppError('Không tìm thấy hồ sơ điều phối.', 404, 'ISSUE_NOT_FOUND');

  const closed = await coordinationRepository.closeIssue(ma_dieu_phoi, ket_qua_khac_phuc);

  await domainEvents.recordAudit({
    ma_nguoi_dung: actor.ma_nguoi_dung,
    vai_tro: actor.vai_tro_he_thong,
    hanh_dong: 'Đóng hồ sơ điều phối (UC-05.8)',
    bang_tac_dong: 'van_de_dieu_phoi',
    ma_ban_ghi: ma_dieu_phoi
  });
  domainEvents.emitDashboardUpdated({ ma_dieu_phoi });

  return closed;
}

export async function scanSlaAndOverdueTasks() {
  const today = toDateOnly(new Date());
  const overdueTasks = await prisma.congViec.findMany({
    where: {
      deleted_at: null,
      trang_thai: { notIn: [TrangThaiCongViec.HOAN_THANH, TrangThaiCongViec.DA_HUY] },
      deadline: { lt: today }
    },
    include: {
      phan_congs: {
        where: {
          deleted_at: null,
          vai_tro_trong_task: VaiTroTrongTask.PHU_TRACH_CHINH,
          trang_thai_nhan_viec: { notIn: [TrangThaiNhanViec.DA_CHUYEN_GIAO, TrangThaiNhanViec.DA_THU_HOI] }
        }
      }
    }
  });

  let createdCount = 0;
  for (const t of overdueTasks) {
    const existingOpen = await prisma.vanDeDieuPhoi.findFirst({
      where: {
        ma_cong_viec: t.ma_cong_viec,
        loai_van_de: LoaiVanDe.CHAM_TIEN_DO,
        trang_thai: { not: TrangThaiDieuPhoi.DA_XU_LY_XONG },
        deleted_at: null
      }
    });
    if (!existingOpen) {
      await prisma.vanDeDieuPhoi.create({
        data: {
          ma_dieu_phoi: genCode('DP'),
          nguon_phat_hien: NguonPhatHien.TU_DONG,
          ma_cong_viec: t.ma_cong_viec,
          ma_nguoi_lien_quan: t.phan_congs[0]?.ma_nguoi_dung ?? null,
          loai_van_de: LoaiVanDe.CHAM_TIEN_DO,
          muc_do_anh_huong: 'NGHIEM_TRONG',
          mo_ta_nguyen_nhan: `Công việc [${t.ma_cong_viec}] đã quá hạn (Deadline: ${formatIsoDate(t.deadline)}).`,
          danh_gia_deadline: 'Không thể kịp - Cần dời hạn'
        }
      });
      createdCount++;
    }
  }
  return { overdueFound: overdueTasks.length, newAlertsCreated: createdCount };
}
