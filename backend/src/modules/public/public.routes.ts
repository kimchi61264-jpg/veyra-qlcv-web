import { LoaiDoiTuongDinhKem, MucDoUuTien, PhanLoaiCongViec, VaiTroHeThong } from '@prisma/client';
import { NextFunction, Request, Response, Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { saveUploadedFile } from '../../adapters/storage.adapter';
import { prisma } from '../../config/prisma';
import { validateBody } from '../../middlewares/validateSchema';
import { broadcastRealtimeEvent } from '../../realtime/socket';
import { AppError, sendSuccess } from '../../utils/apiResponse';
import { genCode, writeAuditLog } from '../../utils/auditLog';
import { dispatchNotification } from '../notifications/notifications.service';

const ALLOWED_MIME = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/pdf',
  'text/plain',
  'text/csv',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
]);

const publicUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new AppError('Định dạng tệp không được hỗ trợ', 400, 'INVALID_FILE_TYPE'));
    }
  }
});

const publicRequestSchema = z.object({
  ten_khach_hang: z.string().trim().min(2, 'Vui lòng nhập họ tên hoặc tên đơn vị').max(150),
  email_khach_hang: z.string().trim().email('Email liên hệ không hợp lệ'),
  sdt_khach_hang: z.string().trim().max(30).optional().nullable(),
  tieu_de: z.string().trim().min(3, 'Tiêu đề tối thiểu 3 ký tự').max(250),
  noi_dung: z.string().trim().min(5, 'Nội dung chi tiết tối thiểu 5 ký tự'),
  ma_loai: z.string().trim().min(1, 'Vui lòng chọn loại yêu cầu'),
  muc_do_uu_tien: z.nativeEnum(MucDoUuTien).default(MucDoUuTien.TRUNG_BINH),
  deadline_mong_muon: z.string().optional().nullable(),
  tai_lieu_url: z.string().trim().optional().nullable()
});

export const publicRouter = Router();

publicRouter.get('/metadata', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const workGroups = await prisma.nhomCongViec.findMany({
      where: { deleted_at: null, trang_thai: true },
      include: {
        loai_cong_viecs: {
          where: { deleted_at: null, trang_thai: true },
          orderBy: { ten_loai: 'asc' }
        }
      },
      orderBy: { ten_nhom: 'asc' }
    });
    return sendSuccess(res, { workGroups });
  } catch (err) {
    return next(err);
  }
});

publicRouter.post(
  '/uploads',
  publicUpload.single('file'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        return next(new AppError('Vui lòng chọn tệp đính kèm', 400, 'MISSING_FILE'));
      }
      const stored = await saveUploadedFile(req.file);
      return sendSuccess(res, stored, 201);
    } catch (err) {
      return next(err);
    }
  }
);

publicRouter.post(
  '/requests',
  validateBody(publicRequestSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input = req.body as z.infer<typeof publicRequestSchema>;
      const loai = await prisma.loaiCongViec.findFirst({
        where: { ma_loai: input.ma_loai, deleted_at: null }
      });
      if (!loai) {
        throw new AppError('Loại yêu cầu không tồn tại.', 404, 'LOAI_NOT_FOUND');
      }

      const guestActor = await prisma.nguoiDung.findFirst({
        where: {
          deleted_at: null,
          trang_thai: 'HOAT_DONG',
          vai_tro_he_thong: { in: [VaiTroHeThong.NGUOI_YEU_CAU, VaiTroHeThong.ADMIN] }
        },
        orderBy: { created_at: 'asc' }
      });
      if (!guestActor) {
        throw new AppError('Hệ thống chưa có tài khoản tiếp nhận cổng khách.', 500, 'PORTAL_MISCONFIGURED');
      }

      const ma_yeu_cau = genCode('YC');
      const created = await prisma.$transaction(async (tx) => {
        const yc = await tx.yeuCauCongViec.create({
          data: {
            ma_yeu_cau,
            nguon_yeu_cau: `Khách Portal (${input.ten_khach_hang})`,
            ma_nguoi_yeu_cau: guestActor.ma_nguoi_dung,
            tieu_de: input.tieu_de,
            noi_dung: input.noi_dung,
            ma_loai: input.ma_loai,
            phan_loai: PhanLoaiCongViec.DOT_XUAT,
            muc_do_uu_tien: input.muc_do_uu_tien,
            deadline_mong_muon: input.deadline_mong_muon ? new Date(input.deadline_mong_muon) : null,
            ten_khach_hang: input.ten_khach_hang,
            email_khach_hang: input.email_khach_hang,
            sdt_khach_hang: input.sdt_khach_hang ?? null
          }
        });

        if (input.tai_lieu_url) {
          await tx.tepDinhKem.create({
            data: {
              ma_tep: genCode('TEP'),
              loai_doi_tuong: LoaiDoiTuongDinhKem.YEU_CAU,
              ma_doi_tuong: ma_yeu_cau,
              ten_tep: 'Tài liệu khách hàng đính kèm',
              duong_dan_url: input.tai_lieu_url,
              loai_mime: 'application/octet-stream',
              kich_thuoc_kb: 1,
              ma_nguoi_tai_len: guestActor.ma_nguoi_dung
            }
          });
        }
        return yc;
      });

      await writeAuditLog({
        ma_nguoi_dung: guestActor.ma_nguoi_dung,
        vai_tro: 'KHACH_PORTAL',
        hanh_dong: `Khách [${input.ten_khach_hang}] gửi yêu cầu từ Public Portal`,
        bang_tac_dong: 'yeu_cau_cong_viec',
        ma_ban_ghi: ma_yeu_cau
      });

      const managers = await prisma.nguoiDung.findMany({
        where: {
          deleted_at: null,
          trang_thai: 'HOAT_DONG',
          vai_tro_he_thong: { in: [VaiTroHeThong.ADMIN, VaiTroHeThong.TRUONG_PHONG] }
        },
        select: { ma_nguoi_dung: true }
      });

      for (const m of managers) {
        await dispatchNotification({
          maNguoiNhan: m.ma_nguoi_dung,
          loaiThongBao: 'YEU_CAU_KHACH_MOI',
          tieuDe: `Yêu cầu mới từ Khách: ${input.tieu_de}`,
          noiDung: `${input.ten_khach_hang} (${input.email_khach_hang}) vừa gửi phiếu ${ma_yeu_cau}.`,
          duongDanDich: '/requests'
        });
      }
      broadcastRealtimeEvent('dashboard:updated', { ma_yeu_cau });

      return sendSuccess(
        res,
        {
          ma_yeu_cau: created.ma_yeu_cau,
          tieu_de: created.tieu_de,
          trang_thai: created.trang_thai,
          ngay_tao: created.ngay_tao
        },
        201
      );
    } catch (err) {
      return next(err);
    }
  }
);

publicRouter.get('/requests/:maYeuCau', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const maYeuCau = String(req.params.maYeuCau).trim().toUpperCase();
    const yc = await prisma.yeuCauCongViec.findFirst({
      where: { ma_yeu_cau: maYeuCau, deleted_at: null },
      select: {
        ma_yeu_cau: true,
        tieu_de: true,
        noi_dung: true,
        muc_do_uu_tien: true,
        trang_thai: true,
        phan_hoi_tham_dinh: true,
        ten_khach_hang: true,
        ngay_tao: true,
        loai_cong_viec: { select: { ten_loai: true } },
        cong_viecs: {
          where: { deleted_at: null },
          select: {
            ma_cong_viec: true,
            ten_cong_viec: true,
            trang_thai: true,
            phan_tram_hoan_thanh: true,
            deadline: true
          }
        }
      }
    });

    if (!yc) {
      throw new AppError('Không tìm thấy mã phiếu yêu cầu này.', 404, 'REQUEST_NOT_FOUND');
    }

    return sendSuccess(res, yc);
  } catch (err) {
    return next(err);
  }
});
