import {
  CapDoCongViec,
  HinhThucGiao,
  LoaiVanDe,
  NguonPhatHien,
  PhamViLich,
  TrangThaiCongViec,
  TrangThaiNhanViec,
  TrangThaiTaiKhoan,
  VaiTroHeThong,
  VaiTroTrongTask
} from '@prisma/client';
import { prisma } from '../../config/prisma';
import { domainEvents } from '../../events/domainEvents';
import { AppError } from '../../utils/apiResponse';
import { genCode, writeAuditLog } from '../../utils/auditLog';
import { assignmentsRepository } from './assignments.repository';
import { buildHolidayIsoSet, countWorkingDaysBetween, formatIsoDate, toDateOnly } from '../../utils/workingDays';

export async function checkStaffAvailability(
  ma_nguoi_dung: string,
  tuNgayInput: string | Date,
  denNgayInput: string | Date,
  gioThem = 0,
  excludeMaPC?: string
) {
  const staff = await prisma.nguoiDung.findFirst({
    where: { ma_nguoi_dung, deleted_at: null }
  });
  if (!staff) throw new AppError('Nhân sự không tồn tại.', 404, 'STAFF_NOT_FOUND');

  const sDate = toDateOnly(tuNgayInput);
  const eDate = toDateOnly(denNgayInput);
  const endD = eDate < sDate ? sDate : eDate;

  const [holidays, personalSchedules, activeAssignments, thresholdCfg] = await Promise.all([
    prisma.lichLamViecNgayNghi.findMany({ where: { pham_vi: PhamViLich.TOAN_CONG_TY, deleted_at: null } }),
    prisma.lichLamViecNgayNghi.findMany({
      where: {
        ma_nguoi_dung,
        pham_vi: PhamViLich.CA_NHAN,
        deleted_at: null,
        tu_ngay: { lte: endD },
        den_ngay: { gte: sDate }
      }
    }),
    prisma.phanCong.findMany({
      where: {
        ma_nguoi_dung,
        deleted_at: null,
        trang_thai_nhan_viec: { notIn: [TrangThaiNhanViec.DA_CHUYEN_GIAO, TrangThaiNhanViec.DA_THU_HOI] },
        ...(excludeMaPC ? { ma_phan_cong: { not: excludeMaPC } } : {}),
        cong_viec: {
          deleted_at: null,
          trang_thai: { notIn: [TrangThaiCongViec.HOAN_THANH, TrangThaiCongViec.DA_HUY] }
        }
      }
    }),
    prisma.cauHinhHeThong.findUnique({ where: { ma_cau_hinh: 'NGUONG_QUA_TAI_PT' } })
  ]);

  const holidaySet = buildHolidayIsoSet(holidays);
  const workingDays = Math.max(1, countWorkingDaysBetween(sDate, endD, holidaySet));
  const baseHours = workingDays * staff.gio_lam_chuan_ngay;

  let adjustHours = 0;
  const leaveConflicts: string[] = [];
  for (const sc of personalSchedules) {
    const ovStart = sc.tu_ngay > sDate ? sc.tu_ngay : sDate;
    const ovEnd = sc.den_ngay < endD ? sc.den_ngay : endD;
    const ovDays = Math.max(1, countWorkingDaysBetween(ovStart, ovEnd, holidaySet));
    adjustHours += ovDays * sc.gio_dieu_chinh_ngay;
    if (sc.gio_dieu_chinh_ngay < 0) {
      leaveConflicts.push(`${sc.loai_ngay} (${formatIsoDate(ovStart)} → ${formatIsoDate(ovEnd)})`);
    }
  }

  const availableHours = Math.max(0, baseHours + adjustHours);

  let existingOverlapHours = 0;
  for (const a of activeAssignments) {
    if (a.tu_ngay <= endD && a.den_ngay >= sDate && a.gio_phan_bo > 0) {
      const totalDays = Math.max(1, countWorkingDaysBetween(a.tu_ngay, a.den_ngay, holidaySet));
      const ovS = a.tu_ngay > sDate ? a.tu_ngay : sDate;
      const ovE = a.den_ngay < endD ? a.den_ngay : endD;
      const ovDays = Math.max(1, countWorkingDaysBetween(ovS, ovE, holidaySet));
      existingOverlapHours += a.gio_phan_bo * (ovDays / totalDays);
    }
  }

  const projectedHours = Math.round((existingOverlapHours + gioThem) * 10) / 10;
  const thresholdPercent = Number(thresholdCfg?.gia_tri ?? 100) || 100;
  const loadPercent =
    availableHours <= 0
      ? projectedHours > 0
        ? 999
        : 0
      : Math.round((projectedHours / availableHours) * 1000) / 10;

  return {
    ma_nguoi_dung: staff.ma_nguoi_dung,
    ho_ten: staff.ho_ten,
    availableHours,
    existingOverlapHours: Math.round(existingOverlapHours * 10) / 10,
    addHours: gioThem,
    projectedHours,
    loadPercent,
    thresholdPercent,
    isOverloaded: loadPercent > thresholdPercent,
    hasLeaveConflict: leaveConflicts.length > 0,
    leaveConflicts
  };
}

export async function listAssignments(user: { ma_nguoi_dung: string; vai_tro_he_thong: VaiTroHeThong }) {
  const isStaffOnly = user.vai_tro_he_thong === VaiTroHeThong.NHAN_VIEN;
  return assignmentsRepository.findAllAssignments(isStaffOnly ? user.ma_nguoi_dung : undefined);
}

export async function assignTaskRACI(
  actor: { ma_nguoi_dung: string; vai_tro_he_thong: VaiTroHeThong },
  input: {
    ma_cong_viec: string;
    hinh_thuc_giao: HinhThucGiao;
    ma_phong_ban?: string | null;
    ma_nguoi_dung: string;
    vai_tro_trong_task: VaiTroTrongTask;
    trach_nhiem_cu_the: string;
    gio_phan_bo: number;
    tu_ngay: string;
    den_ngay: string;
    auto_transfer_if_exist: boolean;
    allow_overload_override: boolean;
  }
) {
  const task = await prisma.congViec.findFirst({
    where: { ma_cong_viec: input.ma_cong_viec, deleted_at: null }
  });
  if (!task) throw new AppError('Công việc không tồn tại.', 404, 'TASK_NOT_FOUND');

  // BR-07: Kiểm tra điều kiện đủ kế hoạch
  if (
    task.trang_thai === TrangThaiCongViec.HOAN_THANH ||
    task.trang_thai === TrangThaiCongViec.DA_HUY
  ) {
    throw new AppError(`Công việc đã ở trạng thái [${task.trang_thai}], không thể giao mới (BR-07).`, 400, 'TASK_CLOSED');
  }
  if (task.cap_do !== CapDoCongViec.MILESTONE && task.gio_du_kien_kh <= 0) {
    throw new AppError('Vi phạm BR-07: Công việc thiếu Giờ dự kiến > 0.', 400, 'MISSING_PLAN');
  }

  const staff = await prisma.nguoiDung.findFirst({
    where: { ma_nguoi_dung: input.ma_nguoi_dung, deleted_at: null }
  });
  if (!staff || staff.trang_thai !== TrangThaiTaiKhoan.HOAT_DONG) {
    throw new AppError('Nhân sự nhận việc không tồn tại hoặc không hoạt động.', 400, 'INVALID_STAFF');
  }

  const tuNgay = toDateOnly(input.tu_ngay);
  const denNgay = toDateOnly(input.den_ngay);
  if (denNgay < tuNgay) {
    throw new AppError('Đến ngày phân công không được nhỏ hơn Từ ngày.', 400, 'INVALID_DATE_RANGE');
  }

  // BR-08: Kiểm tra trùng vai trò & duy nhất 1 Phụ trách chính
  const existingActive = await prisma.phanCong.findMany({
    where: {
      ma_cong_viec: input.ma_cong_viec,
      deleted_at: null,
      trang_thai_nhan_viec: { notIn: [TrangThaiNhanViec.DA_CHUYEN_GIAO, TrangThaiNhanViec.DA_THU_HOI] }
    }
  });

  let oldMainToTransferId: string | null = null;
  for (const ex of existingActive) {
    if (ex.ma_nguoi_dung === input.ma_nguoi_dung && ex.vai_tro_trong_task === input.vai_tro_trong_task) {
      throw new AppError('Nhân sự này đã được giao vai trò này trên công việc rồi.', 409, 'DUPLICATE_ASSIGNMENT');
    }
    if (
      input.vai_tro_trong_task === VaiTroTrongTask.PHU_TRACH_CHINH &&
      ex.vai_tro_trong_task === VaiTroTrongTask.PHU_TRACH_CHINH
    ) {
      if (!input.auto_transfer_if_exist) {
        throw new AppError(
          'Vi phạm BR-08: Công việc đã có Người phụ trách chính. Hãy dùng chức năng Chuyển giao hoặc bật auto_transfer_if_exist.',
          409,
          'MAIN_ASSIGNEE_EXISTS'
        );
      }
      oldMainToTransferId = ex.ma_phan_cong;
    }
  }

  // BR-09: Kiểm tra quá tải & trùng lịch nghỉ phép
  const avail = await checkStaffAvailability(input.ma_nguoi_dung, tuNgay, denNgay, input.gio_phan_bo);
  if ((avail.isOverloaded || avail.hasLeaveConflict) && !input.allow_overload_override) {
    throw new AppError(
      `Cảnh báo BR-09 [${staff.ho_ten}]: Tải dự kiến ${avail.loadPercent}% (ngưỡng ${avail.thresholdPercent}%)${
        avail.hasLeaveConflict ? ' | Trùng lịch: ' + avail.leaveConflicts.join(', ') : ''
      }.`,
      409,
      'CAPACITY_CONFLICT',
      avail
    );
  }

  const ma_phan_cong = genCode('PC');
  const created = await prisma.$transaction(async (tx) => {
    if (oldMainToTransferId) {
      await tx.phanCong.update({
        where: { ma_phan_cong: oldMainToTransferId },
        data: {
          trang_thai_nhan_viec: TrangThaiNhanViec.DA_CHUYEN_GIAO,
          ma_nguoi_thay_the: input.ma_nguoi_dung,
          ly_do_chuyen_giao: 'Chuyển giao khi phân công Phụ trách chính mới'
        }
      });
    }

    const pc = await tx.phanCong.create({
      data: {
        ma_phan_cong,
        ma_cong_viec: input.ma_cong_viec,
        hinh_thuc_giao: input.hinh_thuc_giao,
        ma_phong_ban: input.ma_phong_ban ?? staff.ma_phong_ban,
        ma_nguoi_dung: input.ma_nguoi_dung,
        vai_tro_trong_task: input.vai_tro_trong_task,
        trach_nhiem_cu_the: input.trach_nhiem_cu_the,
        gio_phan_bo: input.gio_phan_bo,
        tu_ngay: tuNgay,
        den_ngay: denNgay,
        ma_nguoi_giao: actor.ma_nguoi_dung,
        trang_thai_nhan_viec: TrangThaiNhanViec.CHO_XAC_NHAN
      }
    });

    if (
      input.vai_tro_trong_task === VaiTroTrongTask.PHU_TRACH_CHINH &&
      task.trang_thai === TrangThaiCongViec.MOI_TAO
    ) {
      await tx.congViec.update({
        where: { ma_cong_viec: task.ma_cong_viec },
        data: { trang_thai: TrangThaiCongViec.DA_GIAO }
      });
    }

    if (avail.isOverloaded || avail.hasLeaveConflict) {
      await tx.vanDeDieuPhoi.create({
        data: {
          ma_dieu_phoi: genCode('DP'),
          nguon_phat_hien: NguonPhatHien.TU_DONG,
          ma_cong_viec: task.ma_cong_viec,
          ma_nguoi_lien_quan: input.ma_nguoi_dung,
          loai_van_de: avail.hasLeaveConflict ? LoaiVanDe.TRUNG_LICH : LoaiVanDe.QUA_TAI,
          muc_do_anh_huong: 'CAO',
          mo_ta_nguyen_nhan: `Giao việc vượt ngưỡng cho ${staff.ho_ten}: Tải ${avail.loadPercent}% (${avail.projectedHours}h/${avail.availableHours}h).`
        }
      });
    }

    return pc;
  });

  await writeAuditLog({
    ma_nguoi_dung: actor.ma_nguoi_dung,
    vai_tro: actor.vai_tro_he_thong,
    hanh_dong: `Giao việc RACI [${input.vai_tro_trong_task}] (UC-03.3)`,
    bang_tac_dong: 'phan_cong',
    ma_ban_ghi: ma_phan_cong,
    du_lieu_moi: { ma_cong_viec: task.ma_cong_viec, ma_nguoi_dung: staff.ma_nguoi_dung, gio: input.gio_phan_bo }
  });

  await domainEvents.notifyTaskAssigned({
    maNguoiNhan: staff.ma_nguoi_dung,
    tenCongViec: task.ten_cong_viec,
    vaiTroTrongTask: input.vai_tro_trong_task,
    gioPhanBo: input.gio_phan_bo,
    maCongViec: task.ma_cong_viec,
    maDuAn: task.ma_du_an
  });

  return { assignment: created, availability: avail };
}

export async function respondToAssignment(
  actor: { ma_nguoi_dung: string; vai_tro_he_thong: VaiTroHeThong },
  ma_phan_cong: string,
  input: { trang_thai_nhan_viec: 'DA_NHAN_VIEC' | 'XIN_DIEU_CHINH'; ghi_chu?: string }
) {
  if (input.trang_thai_nhan_viec === TrangThaiNhanViec.XIN_DIEU_CHINH && !input.ghi_chu?.trim()) {
    throw new AppError('Bắt buộc nhập ghi chú lý do khi chọn Xin điều chỉnh (BR-10).', 400, 'REASON_REQUIRED');
  }

  const pc = await prisma.phanCong.findFirst({ where: { ma_phan_cong, deleted_at: null } });
  if (!pc) throw new AppError('Không tìm thấy phân công.', 404, 'ASSIGNMENT_NOT_FOUND');

  if (actor.vai_tro_he_thong === VaiTroHeThong.NHAN_VIEN && pc.ma_nguoi_dung !== actor.ma_nguoi_dung) {
    throw new AppError('Bạn chỉ được xác nhận phân công của chính mình.', 403, 'FORBIDDEN');
  }

  const updated = await prisma.$transaction(async (tx) => {
    const res = await tx.phanCong.update({
      where: { ma_phan_cong },
      data: {
        trang_thai_nhan_viec: input.trang_thai_nhan_viec,
        ngay_xac_nhan: new Date()
      }
    });

    if (
      input.trang_thai_nhan_viec === TrangThaiNhanViec.DA_NHAN_VIEC &&
      pc.vai_tro_trong_task === VaiTroTrongTask.PHU_TRACH_CHINH
    ) {
      await tx.congViec.updateMany({
        where: {
          ma_cong_viec: pc.ma_cong_viec,
          trang_thai: { in: [TrangThaiCongViec.MOI_TAO, TrangThaiCongViec.DA_GIAO] }
        },
        data: {
          trang_thai: TrangThaiCongViec.DANG_THUC_HIEN,
          ngay_bat_dau_tt: new Date()
        }
      });
    } else if (input.trang_thai_nhan_viec === TrangThaiNhanViec.XIN_DIEU_CHINH) {
      await tx.vanDeDieuPhoi.create({
        data: {
          ma_dieu_phoi: genCode('DP'),
          nguon_phat_hien: NguonPhatHien.NHAN_VIEN,
          ma_cong_viec: pc.ma_cong_viec,
          ma_nguoi_lien_quan: pc.ma_nguoi_dung,
          loai_van_de: LoaiVanDe.THIEU_NGUON_LUC,
          mo_ta_nguyen_nhan: `Nhân sự xin điều chỉnh phân công ${ma_phan_cong}: ${input.ghi_chu}`
        }
      });
    }
    return res;
  });

  await writeAuditLog({
    ma_nguoi_dung: actor.ma_nguoi_dung,
    vai_tro: actor.vai_tro_he_thong,
    hanh_dong: `Phản hồi nhận việc -> ${input.trang_thai_nhan_viec} (UC-03.5)`,
    bang_tac_dong: 'phan_cong',
    ma_ban_ghi: ma_phan_cong
  });

  return updated;
}

export async function transferAssignment(
  actor: { ma_nguoi_dung: string; vai_tro_he_thong: VaiTroHeThong },
  ma_phan_cong: string,
  input: {
    ma_nguoi_nhan_moi: string;
    ly_do_chuyen_giao: string;
    gio_phan_bo_moi?: number;
    allow_overload_override: boolean;
  }
) {
  const oldPC = await prisma.phanCong.findFirst({ where: { ma_phan_cong, deleted_at: null } });
  if (!oldPC) throw new AppError('Không tìm thấy phân công cần chuyển giao.', 404, 'ASSIGNMENT_NOT_FOUND');
  if (oldPC.ma_nguoi_dung === input.ma_nguoi_nhan_moi) {
    throw new AppError('Người nhận mới trùng với người hiện tại.', 400, 'SAME_USER');
  }

  const newStaff = await prisma.nguoiDung.findFirst({
    where: { ma_nguoi_dung: input.ma_nguoi_nhan_moi, deleted_at: null }
  });
  if (!newStaff || newStaff.trang_thai !== TrangThaiTaiKhoan.HOAT_DONG) {
    throw new AppError('Nhân sự tiếp nhận mới không hợp lệ.', 400, 'INVALID_STAFF');
  }

  const gioMoi = input.gio_phan_bo_moi ?? oldPC.gio_phan_bo;
  const avail = await checkStaffAvailability(input.ma_nguoi_nhan_moi, oldPC.tu_ngay, oldPC.den_ngay, gioMoi, ma_phan_cong);
  if ((avail.isOverloaded || avail.hasLeaveConflict) && !input.allow_overload_override) {
    throw new AppError(`Nhân sự mới đang quá tải (${avail.loadPercent}%) hoặc trùng lịch nghỉ.`, 409, 'CAPACITY_CONFLICT', avail);
  }

  const newMaPC = genCode('PC');
  const result = await prisma.$transaction(async (tx) => {
    // BR-10: Giữ nguyên bản ghi cũ & đổi trạng thái DA_CHUYEN_GIAO
    const closedOld = await tx.phanCong.update({
      where: { ma_phan_cong },
      data: {
        trang_thai_nhan_viec: TrangThaiNhanViec.DA_CHUYEN_GIAO,
        ma_nguoi_thay_the: input.ma_nguoi_nhan_moi,
        ly_do_chuyen_giao: input.ly_do_chuyen_giao
      }
    });

    const createdNew = await tx.phanCong.create({
      data: {
        ma_phan_cong: newMaPC,
        ma_cong_viec: oldPC.ma_cong_viec,
        hinh_thuc_giao: oldPC.hinh_thuc_giao,
        ma_phong_ban: newStaff.ma_phong_ban,
        ma_nguoi_dung: input.ma_nguoi_nhan_moi,
        vai_tro_trong_task: oldPC.vai_tro_trong_task,
        trach_nhiem_cu_the: oldPC.trach_nhiem_cu_the,
        gio_phan_bo: gioMoi,
        tu_ngay: oldPC.tu_ngay,
        den_ngay: oldPC.den_ngay,
        ma_nguoi_giao: actor.ma_nguoi_dung,
        trang_thai_nhan_viec: TrangThaiNhanViec.CHO_XAC_NHAN
      }
    });

    return { closedOld, createdNew };
  });

  await writeAuditLog({
    ma_nguoi_dung: actor.ma_nguoi_dung,
    vai_tro: actor.vai_tro_he_thong,
    hanh_dong: 'Chuyển giao phân công (UC-03.6, BR-10)',
    bang_tac_dong: 'phan_cong',
    ma_ban_ghi: newMaPC,
    du_lieu_cu: { ma_phan_cong_cu: ma_phan_cong, ma_nguoi_dung: oldPC.ma_nguoi_dung },
    du_lieu_moi: { ma_phan_cong_moi: newMaPC, ma_nguoi_dung: input.ma_nguoi_nhan_moi, ly_do: input.ly_do_chuyen_giao }
  });

  return result;
}

export async function revokeAssignment(
  actor: { ma_nguoi_dung: string; vai_tro_he_thong: VaiTroHeThong },
  ma_phan_cong: string
) {
  const pc = await prisma.phanCong.findFirst({ where: { ma_phan_cong, deleted_at: null } });
  if (!pc) throw new AppError('Không tìm thấy phân công.', 404, 'ASSIGNMENT_NOT_FOUND');

  const updated = await prisma.phanCong.update({
    where: { ma_phan_cong },
    data: { trang_thai_nhan_viec: TrangThaiNhanViec.DA_THU_HOI }
  });

  await writeAuditLog({
    ma_nguoi_dung: actor.ma_nguoi_dung,
    vai_tro: actor.vai_tro_he_thong,
    hanh_dong: 'Thu hồi phân công (UC-03.7)',
    bang_tac_dong: 'phan_cong',
    ma_ban_ghi: ma_phan_cong
  });

  return updated;
}
