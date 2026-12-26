import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { TrangThaiTaiKhoan, VaiTroHeThong } from '@prisma/client';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { AppError } from '../utils/apiResponse';

export interface AuthUserPayload {
  ma_nguoi_dung: string;
  email: string;
  ho_ten: string;
  so_dien_thoai?: string | null;
  vai_tro_he_thong: VaiTroHeThong;
  ma_phong_ban: string | null;
  trang_thai?: TrangThaiTaiKhoan;
  phong_ban?: { ma_phong_ban: string; ten_phong_ban: string } | null;
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthUserPayload;
  }
}

export async function authJwt(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Vui lòng đăng nhập để tiếp tục.', 401, 'UNAUTHORIZED');
    }

    const token = authHeader.substring(7).trim();
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as { sub?: string };
    if (!decoded.sub) {
      throw new AppError('Token không hợp lệ.', 401, 'INVALID_TOKEN');
    }

    const user = await prisma.nguoiDung.findFirst({
      where: { ma_nguoi_dung: decoded.sub, deleted_at: null },
      select: {
        ma_nguoi_dung: true,
        email: true,
        ho_ten: true,
        so_dien_thoai: true,
        vai_tro_he_thong: true,
        ma_phong_ban: true,
        trang_thai: true,
        phong_ban: { select: { ma_phong_ban: true, ten_phong_ban: true } }
      }
    });

    if (!user) {
      throw new AppError('Tài khoản không tồn tại.', 401, 'USER_NOT_FOUND');
    }
    if (user.trang_thai !== TrangThaiTaiKhoan.HOAT_DONG) {
      throw new AppError('Tài khoản đang bị khóa hoặc đã nghỉ việc.', 403, 'ACCOUNT_LOCKED');
    }

    req.user = {
      ma_nguoi_dung: user.ma_nguoi_dung,
      email: user.email,
      ho_ten: user.ho_ten,
      so_dien_thoai: user.so_dien_thoai,
      vai_tro_he_thong: user.vai_tro_he_thong,
      ma_phong_ban: user.ma_phong_ban,
      trang_thai: user.trang_thai,
      phong_ban: user.phong_ban
    };
    next();
  } catch (err) {
    if (err instanceof AppError) {
      next(err);
      return;
    }
    next(new AppError('Phiên đăng nhập đã hết hạn hoặc không hợp lệ.', 401, 'UNAUTHORIZED'));
  }
}

export function rbacGuard(allowedRoles: VaiTroHeThong[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('Chưa xác thực người dùng.', 401, 'UNAUTHORIZED'));
      return;
    }
    if (!allowedRoles.includes(req.user.vai_tro_he_thong)) {
      next(new AppError('Bạn không có quyền thực hiện chức năng này.', 403, 'FORBIDDEN'));
      return;
    }
    next();
  };
}