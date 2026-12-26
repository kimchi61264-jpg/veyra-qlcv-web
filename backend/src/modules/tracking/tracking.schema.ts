import { LoaiVanDe } from '@prisma/client';
import { z } from 'zod';

export const updateProgressSchema = z.object({
  ma_cong_viec: z.string().trim().min(1),
  phan_tram_moi: z.number().min(0).max(100),
  so_gio_thuc_te: z.number().min(0).max(500),
  noi_dung_ket_qua: z.string().trim().min(3, 'Vui lòng mô tả kết quả đã thực hiện'),
  link_minh_chung: z.string().trim().optional().nullable(),
  de_nghi_nghiem_thu: z.boolean().default(false)
});

export const reviewTaskSchema = z.object({
  ket_qua_duyet: z.enum(['DAT', 'CHUA_DAT']),
  nhan_xet_duyet: z.string().trim().optional(),
  phan_tram_dieu_chinh: z.number().min(0).max(95).optional()
});

export const reportIssueSchema = z.object({
  ma_cong_viec: z.string().trim().min(1),
  loai_van_de: z.nativeEnum(LoaiVanDe),
  muc_do_anh_huong: z.enum(['THAP', 'TRUNG_BINH', 'CAO', 'NGHIEM_TRONG']).default('TRUNG_BINH'),
  mo_ta_nguyen_nhan: z.string().trim().min(5, 'Vui lòng mô tả nguyên nhân/vướng mắc')
});

export const createCommentSchema = z.object({
  ma_cong_viec: z.string().trim().min(1),
  noi_dung: z.string().trim().min(1, 'Nội dung bình luận không được để trống').max(2000)
});
