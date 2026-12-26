import { HinhThucGiao, TrangThaiNhanViec, VaiTroTrongTask } from '@prisma/client';
import { z } from 'zod';

export const assignTaskSchema = z.object({
  ma_cong_viec: z.string().trim().min(1),
  hinh_thuc_giao: z.nativeEnum(HinhThucGiao).default(HinhThucGiao.CA_NHAN),
  ma_phong_ban: z.string().trim().optional().nullable(),
  ma_nguoi_dung: z.string().trim().min(1),
  vai_tro_trong_task: z.nativeEnum(VaiTroTrongTask).default(VaiTroTrongTask.PHU_TRACH_CHINH),
  trach_nhiem_cu_the: z.string().trim().min(3, 'Vui lòng mô tả trách nhiệm cụ thể'),
  gio_phan_bo: z.number().min(0).max(2000),
  tu_ngay: z.string().min(10),
  den_ngay: z.string().min(10),
  auto_transfer_if_exist: z.boolean().default(false),
  allow_overload_override: z.boolean().default(false)
});

export const respondAssignmentSchema = z.object({
  trang_thai_nhan_viec: z.enum([TrangThaiNhanViec.DA_NHAN_VIEC, TrangThaiNhanViec.XIN_DIEU_CHINH]),
  ghi_chu: z.string().trim().optional()
});

export const transferAssignmentSchema = z.object({
  ma_nguoi_nhan_moi: z.string().trim().min(1),
  ly_do_chuyen_giao: z.string().trim().min(3, 'Bắt buộc nhập lý do chuyển giao'),
  gio_phan_bo_moi: z.number().min(0).max(2000).optional(),
  allow_overload_override: z.boolean().default(false)
});
