import { CapDoCongViec, LoaiQuanHePhuThuoc, MucDoUuTien, PhanLoaiCongViec } from '@prisma/client';
import { z } from 'zod';

export const createProjectSchema = z.object({
  ten_du_an: z.string().trim().min(3).max(250),
  mo_ta: z.string().trim().optional().nullable(),
  ma_quan_ly: z.string().trim().optional(),
  ngay_bat_dau: z.string().min(10),
  ngay_ket_thuc: z.string().min(10),
  danh_sach_giai_doan: z.string().trim().optional().nullable()
});

export const createTaskSchema = z.object({
  ma_yeu_cau: z.string().trim().optional().nullable(),
  ma_du_an: z.string().trim().optional().nullable(),
  giai_doan: z.string().trim().optional().nullable(),
  cap_do: z.nativeEnum(CapDoCongViec).default(CapDoCongViec.TASK),
  ma_cong_viec_cha: z.string().trim().optional().nullable(),
  thu_tu_hien_thi: z.number().int().positive().default(1),
  ten_cong_viec: z.string().trim().min(3).max(250),
  mo_ta: z.string().trim().optional().nullable(),
  ma_loai: z.string().trim().min(1),
  phan_loai: z.nativeEnum(PhanLoaiCongViec).default(PhanLoaiCongViec.DU_AN),
  muc_do_uu_tien: z.nativeEnum(MucDoUuTien).default(MucDoUuTien.TRUNG_BINH),
  ngay_bat_dau_kh: z.string().min(10),
  duration_ngay: z.number().int().positive().max(365).default(1),
  deadline: z.string().min(10),
  gio_du_kien_kh: z.number().min(0).max(2000)
});

export const updateTaskSchema = createTaskSchema.partial();

export const createDependencySchema = z.object({
  ma_cong_viec_truoc: z.string().trim().min(1),
  ma_cong_viec_sau: z.string().trim().min(1),
  loai_quan_he: z.nativeEnum(LoaiQuanHePhuThuoc).default(LoaiQuanHePhuThuoc.FS)
});
