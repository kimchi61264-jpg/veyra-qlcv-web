import {
  CapDoCongViec,
  LoaiDoiTuongDinhKem,
  MucDoUuTien,
  PhamViLich,
  PhanLoaiCongViec,
  TrangThaiCongViec,
  TrangThaiYeuCau,
  VaiTroHeThong
} from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/apiResponse';
import { genCode, writeAuditLog } from '../../utils/auditLog';
import { buildHolidayIsoSet, calculateEndDateWorkingDays, toDateOnly } from '../../utils/workingDays';
import * as repo from './requests.repository';

export async function listRequests(
  user: { ma_nguoi_dung: string; vai_tro_he_thong: VaiTroHeThong },
  filters?: { trang_thai?: TrangThaiYeuCau; search?: string }
) {
  return repo.findRequestsByScope(user, filters);
}

export async function createRequest(
  user: { ma_nguoi_dung: string; vai_tro_he_thong: VaiTroHeThong },
  input: {
    nguon_yeu_cau: string;
    tieu_de: string;
    noi_dung: string;
    ma_loai: string;
    phan_loai: PhanLoaiCongViec;
    muc_do_uu_tien: MucDoUuTien;
    deadline_mong_muon?: string | null;
    tai_lieu_url?: string | null;
  }
) {
  const workType = await prisma.loaiCongViec.findFirst({
    where: { ma_loai: input.ma_loai, deleted_at: null }
  });
  if (!workType) {
    throw new AppError('Loại công việc không tồn tại trong danh mục.', 400, 'INVALID_WORK_TYPE');
  }

  let deadlineDate: Date | null = null;
  if (input.deadline_mong_muon) {
    deadlineDate = toDateOnly(input.deadline_mong_muon);
    if (isNaN(deadlineDate.getTime()) || deadlineDate < toDateOnly(new Date())) {
      throw new AppError('Deadline mong muốn không được nằm trong quá khứ.', 400, 'INVALID_DEADLINE');
    }
  }

  const ma_yeu_cau = genCode('YC');
  const created = await prisma.$transaction(async (tx) => {
    const req = await tx.yeuCauCongViec.create({
      data: {
        ma_yeu_cau,
        nguon_yeu_cau: input.nguon_yeu_cau,
        ma_nguoi_yeu_cau: user.ma_nguoi_dung,
        tieu_de: input.tieu_de,
        noi_dung: input.noi_dung,
        ma_loai: input.ma_loai,
        phan_loai: input.phan_loai,
        muc_do_uu_tien: input.muc_do_uu_tien,
        deadline_mong_muon: deadlineDate,
        trang_thai: TrangThaiYeuCau.CHO_TIEP_NHAN
      }
    });

    if (input.tai_lieu_url) {
      await tx.tepDinhKem.create({
        data: {
          ma_tep: genCode('TEP'),
          loai_doi_tuong: LoaiDoiTuongDinhKem.YEU_CAU,
          ma_doi_tuong: ma_yeu_cau,
          ten_tep: 'Tài liệu đính kèm yêu cầu',
          duong_dan_url: input.tai_lieu_url,
          loai_mime: 'text/uri-list',
          kich_thuoc_kb: 0,
          ma_nguoi_tai_len: user.ma_nguoi_dung
        }
      });
    }
    return req;
  });

  await writeAuditLog({
    ma_nguoi_dung: user.ma_nguoi_dung,
    vai_tro: user.vai_tro_he_thong,
    hanh_dong: 'Tạo phiếu yêu cầu mới (UC-01.1)',
    bang_tac_dong: 'yeu_cau_cong_viec',
    ma_ban_ghi: ma_yeu_cau,
    du_lieu_moi: { tieu_de: created.tieu_de, muc_do_uu_tien: created.muc_do_uu_tien }
  });

  return created;
}

export async function updateOrCancelRequest(
  user: { ma_nguoi_dung: string; vai_tro_he_thong: VaiTroHeThong },
  ma_yeu_cau: string,
  input: Record<string, unknown>,
  isCancel = false
) {
  const existing = await repo.findRequestById(ma_yeu_cau);
  if (!existing) throw new AppError('Không tìm thấy phiếu yêu cầu.', 404, 'REQUEST_NOT_FOUND');

  const isManager =
    user.vai_tro_he_thong === VaiTroHeThong.ADMIN ||
    user.vai_tro_he_thong === VaiTroHeThong.GIAM_DOC ||
    user.vai_tro_he_thong === VaiTroHeThong.TRUONG_PHONG;

  if (!isManager) {
    if (existing.ma_nguoi_yeu_cau !== user.ma_nguoi_dung) {
      throw new AppError('Bạn chỉ được phép sửa/hủy phiếu yêu cầu của chính mình.', 403, 'FORBIDDEN');
    }
    if (
      existing.trang_thai !== TrangThaiYeuCau.CHO_TIEP_NHAN &&
      existing.trang_thai !== TrangThaiYeuCau.CAN_BO_SUNG
    ) {
      throw new AppError(
        `Phiếu đang ở trạng thái [${existing.trang_thai}], không thể tự sửa hoặc hủy (BR-03).`,
        400,
        'REQUEST_LOCKED'
      );
    }
  }

  if (isCancel) {
    await prisma.yeuCauCongViec.update({
      where: { ma_yeu_cau },
      data: { deleted_at: new Date() }
    });
    return { message: `Đã hủy phiếu yêu cầu ${ma_yeu_cau}.` };
  }

  const nextStatus =
    existing.trang_thai === TrangThaiYeuCau.CAN_BO_SUNG
      ? TrangThaiYeuCau.CHO_TIEP_NHAN
      : existing.trang_thai;

  return prisma.yeuCauCongViec.update({
    where: { ma_yeu_cau },
    data: {
      ...(typeof input.tieu_de === 'string' ? { tieu_de: input.tieu_de } : {}),
      ...(typeof input.noi_dung === 'string' ? { noi_dung: input.noi_dung } : {}),
      ...(typeof input.nguon_yeu_cau === 'string' ? { nguon_yeu_cau: input.nguon_yeu_cau } : {}),
      trang_thai: nextStatus
    }
  });
}

export async function processRequestIntake(
  manager: { ma_nguoi_dung: string; vai_tro_he_thong: VaiTroHeThong },
  ma_yeu_cau: string,
  input: {
    trang_thai: TrangThaiYeuCau;
    phan_hoi_tham_dinh?: string;
    create_task_now: boolean;
    ma_du_an?: string | null;
    duration_ngay: number;
    gio_du_kien_kh?: number;
  }
) {
  if (
    (input.trang_thai === TrangThaiYeuCau.CAN_BO_SUNG || input.trang_thai === TrangThaiYeuCau.TU_CHOI) &&
    !input.phan_hoi_tham_dinh?.trim()
  ) {
    throw new AppError(
      'Bắt buộc nhập lý do phản hồi khi Yêu cầu bổ sung hoặc Từ chối phiếu (BR-03).',
      400,
      'REASON_REQUIRED'
    );
  }

  const existing = await repo.findRequestById(ma_yeu_cau);
  if (!existing) throw new AppError('Không tìm thấy phiếu yêu cầu.', 404, 'REQUEST_NOT_FOUND');

  const finalReqStatus =
    input.create_task_now &&
    (input.trang_thai === TrangThaiYeuCau.DA_TIEP_NHAN || input.trang_thai === TrangThaiYeuCau.DANG_TRIEN_KHAI)
      ? TrangThaiYeuCau.DANG_TRIEN_KHAI
      : input.trang_thai;

  const holidays = await prisma.lichLamViecNgayNghi.findMany({
    where: { pham_vi: PhamViLich.TOAN_CONG_TY, deleted_at: null }
  });
  const holidaySet = buildHolidayIsoSet(holidays);

  const result = await prisma.$transaction(async (tx) => {
    const updatedReq = await tx.yeuCauCongViec.update({
      where: { ma_yeu_cau },
      data: {
        trang_thai: finalReqStatus,
        ma_nguoi_tham_dinh: manager.ma_nguoi_dung,
        phan_hoi_tham_dinh: input.phan_hoi_tham_dinh ?? null
      }
    });

    let createdTask = null;
    if (input.create_task_now && finalReqStatus === TrangThaiYeuCau.DANG_TRIEN_KHAI) {
      const startKH = toDateOnly(new Date());
      const endKH = calculateEndDateWorkingDays(startKH, input.duration_ngay, holidaySet);
      const deadline =
        existing.deadline_mong_muon && toDateOnly(existing.deadline_mong_muon) >= startKH
          ? toDateOnly(existing.deadline_mong_muon)
          : endKH;

      createdTask = await tx.congViec.create({
        data: {
          ma_cong_viec: genCode('CV'),
          ma_yeu_cau,
          ma_du_an: input.ma_du_an || null,
          giai_doan: 'Triển khai yêu cầu',
          cap_do: CapDoCongViec.TASK,
          ten_cong_viec: existing.tieu_de,
          mo_ta: existing.noi_dung,
          ma_loai: existing.ma_loai,
          phan_loai: existing.phan_loai,
          muc_do_uu_tien: existing.muc_do_uu_tien,
          ngay_bat_dau_kh: startKH,
          duration_ngay: input.duration_ngay,
          ngay_ket_thuc_kh: endKH,
          deadline,
          gio_du_kien_kh: input.gio_du_kien_kh ?? existing.loai_cong_viec.dinh_muc_gio_chuan,
          trang_thai: TrangThaiCongViec.MOI_TAO,
          ma_nguoi_tao: manager.ma_nguoi_dung
        }
      });
    }

    return { updatedReq, createdTask };
  });

  await writeAuditLog({
    ma_nguoi_dung: manager.ma_nguoi_dung,
    vai_tro: manager.vai_tro_he_thong,
    hanh_dong: `Thẩm định yêu cầu -> ${finalReqStatus} (UC-01.5)`,
    bang_tac_dong: 'yeu_cau_cong_viec',
    ma_ban_ghi: ma_yeu_cau,
    du_lieu_cu: { trang_thai: existing.trang_thai },
    du_lieu_moi: {
      trang_thai: finalReqStatus,
      ma_cong_viec_tao_moi: result.createdTask?.ma_cong_viec ?? null
    }
  });

  return result;
}
