import { LoaiVanDe } from '@prisma/client';
import { z } from 'zod';

export const COORD_ACTIONS = [
  'GUI_NHAC_VIEC',
  'YEU_CAU_LAM_LAI',
  'DIEU_CHINH_DEADLINE',
  'DOI_NHAN_SU',
  'BO_SUNG_NGUON_LUC',
  'PHAN_CHIA_LAI_CONG_VIEC'
] as const;

export const executeCoordinationSchema = z.object({
  ma_dieu_phoi: z.string().trim().optional().nullable(),
  ma_cong_viec: z.string().trim().min(1),
  loai_van_de: z.nativeEnum(LoaiVanDe).default(LoaiVanDe.CHAM_TIEN_DO),
  danh_gia_deadline: z.string().trim().default('Có nguy cơ trễ'),
  phuong_an_dieu_phoi: z.enum(COORD_ACTIONS),
  mo_ta_nguyen_nhan: z.string().trim().min(3),
  han_khac_phuc: z.string().optional().nullable(),
  new_deadline: z.string().optional().nullable(),
  new_ma_nguoi_dung: z.string().trim().optional().nullable(),
  split_hours: z.number().positive().max(500).optional(),
  subtask_title: z.string().trim().optional().nullable()
});

export const closeIssueSchema = z.object({
  ket_qua_khac_phuc: z.string().trim().min(3, 'Vui lòng nhập kết quả khắc phục thực tế')
});
