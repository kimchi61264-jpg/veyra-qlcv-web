import {
  CapDoCongViec,
  LoaiQuanHePhuThuoc,
  PhamViLich,
  TrangThaiCongViec,
  TrangThaiYeuCau,
  VaiTroHeThong
} from '@prisma/client';
import { prisma } from '../../config/prisma';
import { domainEvents } from '../../events/domainEvents';
import { AppError } from '../../utils/apiResponse';
import { genCode, writeAuditLog } from '../../utils/auditLog';
import {
  buildHolidayIsoSet,
  calculateEndDateWorkingDays,
  hasDependencyCycle,
  toDateOnly,
  validateDependencyDates
} from '../../utils/workingDays';
import { planningRepository } from './planning.repository';

export async function listProjects() {
  return planningRepository.findAllProjects();
}

export async function createProject(
  actor: { ma_nguoi_dung: string; vai_tro_he_thong: VaiTroHeThong },
  input: {
    ten_du_an: string;
    mo_ta?: string | null;
    ma_quan_ly?: string;
    ngay_bat_dau: string;
    ngay_ket_thuc: string;
    danh_sach_giai_doan?: string | null;
  }
) {
  const s = toDateOnly(input.ngay_bat_dau);
  const e = toDateOnly(input.ngay_ket_thuc);
  if (isNaN(s.getTime()) || isNaN(e.getTime()) || e < s) {
    throw new AppError('Ngày kết thúc dự án phải >= Ngày bắt đầu.', 400, 'INVALID_DATE_RANGE');
  }

  const ma_du_an = genCode('DA');
  const project = await planningRepository.insertProject({
    ma_du_an,
    ten_du_an: input.ten_du_an,
    mo_ta: input.mo_ta ?? null,
    ma_quan_ly: input.ma_quan_ly || actor.ma_nguoi_dung,
    ngay_bat_dau: s,
    ngay_ket_thuc: e,
    danh_sach_giai_doan:
      input.danh_sach_giai_doan ?? 'GD1: Khởi tạo -> GD2: Thực hiện -> GD3: Nghiệm thu'
  });

  await domainEvents.recordAudit({
    ma_nguoi_dung: actor.ma_nguoi_dung,
    vai_tro: actor.vai_tro_he_thong,
    hanh_dong: 'Khởi tạo Dự án (UC-02.2)',
    bang_tac_dong: 'du_an',
    ma_ban_ghi: ma_du_an
  });

  return project;
}

export async function listTasks(filters?: { ma_du_an?: string; trang_thai?: TrangThaiCongViec }) {
  return planningRepository.findTasksWithRelations(filters);
}

export async function createTaskWBS(
  actor: { ma_nguoi_dung: string; vai_tro_he_thong: VaiTroHeThong },
  input: {
    ma_yeu_cau?: string | null;
    ma_du_an?: string | null;
    giai_doan?: string | null;
    cap_do: CapDoCongViec;
    ma_cong_viec_cha?: string | null;
    thu_tu_hien_thi: number;
    ten_cong_viec: string;
    mo_ta?: string | null;
    ma_loai: string;
    phan_loai: 'THUONG_XUYEN' | 'DOT_XUAT' | 'DU_AN';
    muc_do_uu_tien: 'THAP' | 'TRUNG_BINH' | 'CAO' | 'KHAN_CAP';
    ngay_bat_dau_kh: string;
    duration_ngay: number;
    deadline: string;
    gio_du_kien_kh: number;
  }
) {
  // BR-02: Yêu cầu phải được tiếp nhận trước khi tạo công việc chính thức
  if (input.ma_yeu_cau) {
    const req = await prisma.yeuCauCongViec.findFirst({
      where: { ma_yeu_cau: input.ma_yeu_cau, deleted_at: null }
    });
    if (!req) throw new AppError('Phiếu yêu cầu không tồn tại.', 404, 'REQUEST_NOT_FOUND');
    if (
      req.trang_thai === TrangThaiYeuCau.CHO_TIEP_NHAN ||
      req.trang_thai === TrangThaiYeuCau.CAN_BO_SUNG ||
      req.trang_thai === TrangThaiYeuCau.TU_CHOI
    ) {
      throw new AppError(
        `Vi phạm BR-02: Phiếu yêu cầu [${req.ma_yeu_cau}] đang ở trạng thái [${req.trang_thai}], phải được Tiếp nhận trước khi tạo công việc.`,
        400,
        'REQUEST_NOT_ACCEPTED'
      );
    }
  }

  // BR-04: Subtask bắt buộc thuộc Task cha hợp lệ, không gắn dưới Milestone
  if (input.cap_do === CapDoCongViec.SUBTASK) {
    if (!input.ma_cong_viec_cha) {
      throw new AppError('Vi phạm BR-04: Công việc cấp SUBTASK bắt buộc phải chọn Task cha.', 400, 'PARENT_REQUIRED');
    }
    const parent = await prisma.congViec.findFirst({
      where: { ma_cong_viec: input.ma_cong_viec_cha, deleted_at: null }
    });
    if (!parent) throw new AppError('Task cha không tồn tại.', 404, 'PARENT_NOT_FOUND');
    if (parent.cap_do === CapDoCongViec.MILESTONE) {
      throw new AppError('Vi phạm BR-04: Không thể gắn Subtask bên dưới một Milestone.', 400, 'INVALID_PARENT_LEVEL');
    }
  }

  // BR-06: Thời gian & Lịch nghỉ
  const startKH = toDateOnly(input.ngay_bat_dau_kh);
  const deadline = toDateOnly(input.deadline);
  if (isNaN(startKH.getTime()) || isNaN(deadline.getTime()) || deadline < startKH) {
    throw new AppError('Vi phạm BR-06: Deadline không được nhỏ hơn Ngày bắt đầu.', 400, 'INVALID_DEADLINE');
  }
  if (input.cap_do !== CapDoCongViec.MILESTONE && input.gio_du_kien_kh <= 0) {
    throw new AppError('Giờ dự kiến kế hoạch phải > 0 đối với Task/Subtask.', 400, 'INVALID_HOURS');
  }

  const holidays = await prisma.lichLamViecNgayNghi.findMany({
    where: { pham_vi: PhamViLich.TOAN_CONG_TY, deleted_at: null }
  });
  const holidaySet = buildHolidayIsoSet(holidays);
  const duration = input.cap_do === CapDoCongViec.MILESTONE ? 1 : input.duration_ngay;
  const endKH = calculateEndDateWorkingDays(startKH, duration, holidaySet);

  const ma_cong_viec = genCode('CV');
  const created = await prisma.$transaction(async (tx) => {
    const task = await tx.congViec.create({
      data: {
        ma_cong_viec,
        ma_yeu_cau: input.ma_yeu_cau ?? null,
        ma_du_an: input.ma_du_an ?? null,
        giai_doan: input.giai_doan ?? null,
        cap_do: input.cap_do,
        ma_cong_viec_cha: input.cap_do === CapDoCongViec.SUBTASK ? input.ma_cong_viec_cha! : null,
        thu_tu_hien_thi: input.thu_tu_hien_thi,
        ten_cong_viec: input.ten_cong_viec,
        mo_ta: input.mo_ta ?? null,
        ma_loai: input.ma_loai,
        phan_loai: input.phan_loai,
        muc_do_uu_tien: input.muc_do_uu_tien,
        ngay_bat_dau_kh: startKH,
        duration_ngay: duration,
        ngay_ket_thuc_kh: endKH,
        deadline,
        gio_du_kien_kh: input.gio_du_kien_kh,
        ma_nguoi_tao: actor.ma_nguoi_dung
      }
    });

    if (input.ma_yeu_cau) {
      await tx.yeuCauCongViec.updateMany({
        where: { ma_yeu_cau: input.ma_yeu_cau, trang_thai: TrangThaiYeuCau.DA_TIEP_NHAN },
        data: { trang_thai: TrangThaiYeuCau.DANG_TRIEN_KHAI }
      });
    }
    return task;
  });

  await writeAuditLog({
    ma_nguoi_dung: actor.ma_nguoi_dung,
    vai_tro: actor.vai_tro_he_thong,
    hanh_dong: `Tạo công việc WBS [${input.cap_do}] (UC-02.3)`,
    bang_tac_dong: 'cong_viec',
    ma_ban_ghi: ma_cong_viec
  });

  return {
    ...created,
    canh_bao_han: endKH > deadline ? 'Ngày kết thúc dự kiến đang vượt Deadline' : null
  };
}

export async function addTaskDependency(
  actor: { ma_nguoi_dung: string; vai_tro_he_thong: VaiTroHeThong },
  input: {
    ma_cong_viec_truoc: string;
    ma_cong_viec_sau: string;
    loai_quan_he: LoaiQuanHePhuThuoc;
  }
) {
  const [pred, succ, allEdges] = await Promise.all([
    prisma.congViec.findFirst({ where: { ma_cong_viec: input.ma_cong_viec_truoc, deleted_at: null } }),
    prisma.congViec.findFirst({ where: { ma_cong_viec: input.ma_cong_viec_sau, deleted_at: null } }),
    prisma.phuThuocCongViec.findMany()
  ]);

  if (!pred || !succ) {
    throw new AppError('Công việc trước hoặc công việc sau không tồn tại.', 404, 'TASK_NOT_FOUND');
  }

  // BR-05: Thuật toán DFS chống vòng tròn (A -> B -> A)
  if (hasDependencyCycle(allEdges, input.ma_cong_viec_truoc, input.ma_cong_viec_sau)) {
    throw new AppError(
      'Vi phạm BR-05: Phát hiện phụ thuộc vòng tròn (Circular Dependency) không hợp lệ.',
      400,
      'CIRCULAR_DEPENDENCY'
    );
  }

  // BR-05: Kiểm tra ràng buộc ngày tháng FS/SS/FF/SF
  const dateErr = validateDependencyDates(
    input.loai_quan_he,
    pred.ngay_bat_dau_kh,
    pred.ngay_ket_thuc_kh,
    succ.ngay_bat_dau_kh,
    succ.ngay_ket_thuc_kh
  );
  if (dateErr) {
    throw new AppError(dateErr, 400, 'DEPENDENCY_DATE_CONFLICT');
  }

  const dep = await prisma.phuThuocCongViec.create({
    data: {
      ma_quan_he: genCode('QH'),
      ma_cong_viec_truoc: input.ma_cong_viec_truoc,
      ma_cong_viec_sau: input.ma_cong_viec_sau,
      loai_quan_he: input.loai_quan_he
    }
  });

  await writeAuditLog({
    ma_nguoi_dung: actor.ma_nguoi_dung,
    vai_tro: actor.vai_tro_he_thong,
    hanh_dong: `Thiết lập phụ thuộc ${input.loai_quan_he} (UC-02.5)`,
    bang_tac_dong: 'phu_thuoc_cong_viec',
    ma_ban_ghi: dep.ma_quan_he
  });

  return dep;
}

export async function softDeleteTask(
  actor: { ma_nguoi_dung: string; vai_tro_he_thong: VaiTroHeThong },
  ma_cong_viec: string
) {
  const existing = await prisma.congViec.findFirst({ where: { ma_cong_viec, deleted_at: null } });
  if (!existing) throw new AppError('Không tìm thấy công việc.', 404, 'TASK_NOT_FOUND');

  await prisma.congViec.update({
    where: { ma_cong_viec },
    data: { trang_thai: TrangThaiCongViec.DA_HUY, deleted_at: new Date() }
  });

  await writeAuditLog({
    ma_nguoi_dung: actor.ma_nguoi_dung,
    vai_tro: actor.vai_tro_he_thong,
    hanh_dong: 'Hủy công việc (Xóa mềm BR-16)',
    bang_tac_dong: 'cong_viec',
    ma_ban_ghi: ma_cong_viec
  });

  return { message: `Đã hủy công việc ${ma_cong_viec}.` };
}
