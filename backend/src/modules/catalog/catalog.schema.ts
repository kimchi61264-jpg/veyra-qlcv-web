import { LoaiNgayLich, PhamViLich, TrangThaiTaiKhoan, VaiTroHeThong } from '@prisma/client';
import { z } from 'zod';

export const createUserAdminSchema = z.object({
  ho_ten: z.string().trim().min(2),
  email: z.string().trim().email().toLowerCase(),
  mat_khau: z.string().min(6),
  ma_phong_ban: z.string().trim().optional(),
  chuc_vu: z.string().trim().optional(),
  vai_tro_he_thong: z.nativeEnum(VaiTroHeThong),
  gio_lam_chuan_ngay: z.number().positive().max(24).default(8)
});

export const updateUserRoleSchema = z.object({
  vai_tro_he_thong: z.nativeEnum(VaiTroHeThong).optional(),
  trang_thai: z.nativeEnum(TrangThaiTaiKhoan).optional(),
  ma_phong_ban: z.string().trim().nullable().optional(),
  gio_lam_chuan_ngay: z.number().positive().max(24).optional()
});

export const createDepartmentSchema = z.object({
  ma_phong_ban: z.string().trim().min(2).max(30).toUpperCase(),
  ten_phong_ban: z.string().trim().min(2),
  ma_phong_ban_cha: z.string().trim().nullable().optional()
});

export const createScheduleSchema = z.object({
  pham_vi: z.nativeEnum(PhamViLich),
  ma_nguoi_dung: z.string().trim().nullable().optional(),
  loai_ngay: z.nativeEnum(LoaiNgayLich),
  tu_ngay: z.string().min(10),
  den_ngay: z.string().min(10),
  gio_dieu_chinh_ngay: z.number().min(-16).max(16).default(0),
  ghi_chu: z.string().trim().nullable().optional()
});

export const updateConfigSchema = z.object({
  gia_tri: z.string().trim().min(1)
});