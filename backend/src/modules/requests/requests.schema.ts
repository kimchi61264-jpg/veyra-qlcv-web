import { MucDoUuTien, PhanLoaiCongViec, TrangThaiYeuCau } from '@prisma/client';
import { z } from 'zod';

export const createRequestSchema = z.object({
  nguon_yeu_cau: z.string().trim().min(2, 'Vui lòng chọn nguồn yêu cầu'),
  tieu_de: z.string().trim().min(3, 'Tiêu đề yêu cầu tối thiểu 3 ký tự').max(250),
  noi_dung: z.string().trim().min(5, 'Nội dung chi tiết tối thiểu 5 ký tự'),
  ma_loai: z.string().trim().min(1, 'Vui lòng chọn loại công việc'),
  phan_loai: z.nativeEnum(PhanLoaiCongViec).default(PhanLoaiCongViec.THUONG_XUYEN),
  muc_do_uu_tien: z.nativeEnum(MucDoUuTien).default(MucDoUuTien.TRUNG_BINH),
  deadline_mong_muon: z.string().optional().nullable(),
  tai_lieu_url: z.string().trim().optional().nullable()
});

export const updateRequestSchema = createRequestSchema.partial();

export const intakeDecisionSchema = z.object({
  trang_thai: z.enum([
    TrangThaiYeuCau.DA_TIEP_NHAN,
    TrangThaiYeuCau.CAN_BO_SUNG,
    TrangThaiYeuCau.TU_CHOI,
    TrangThaiYeuCau.DANG_TRIEN_KHAI
  ]),
  phan_hoi_tham_dinh: z.string().trim().optional(),
  create_task_now: z.boolean().default(false),
  ma_du_an: z.string().trim().optional().nullable(),
  duration_ngay: z.number().int().positive().max(365).default(3),
  gio_du_kien_kh: z.number().positive().max(1000).optional()
});
