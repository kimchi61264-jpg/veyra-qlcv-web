import { NextFunction, Request, Response } from 'express';
import { saveUploadedFile } from '../../adapters/storage.adapter';
import { AppError, sendSuccess } from '../../utils/apiResponse';
import {
  listMyNotifications,
  markAllNotificationsRead,
  markNotificationRead
} from './notifications.service';

export async function getNotificationsController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const items = await listMyNotifications(req.user!.ma_nguoi_dung);
    return sendSuccess(res, items);
  } catch (err) {
    return next(err);
  }
}

export async function markReadController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = String(req.params.id);
    await markNotificationRead(id, req.user!.ma_nguoi_dung);
    return sendSuccess(res, { ma_thong_bao: id, da_doc: true });
  } catch (err) {
    return next(err);
  }
}

export async function markAllReadController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    await markAllNotificationsRead(req.user!.ma_nguoi_dung);
    return sendSuccess(res, { da_doc_tat_ca: true });
  } catch (err) {
    return next(err);
  }
}

export async function uploadFileController(
  req: Request,
  res: Response,
  next: NextFunction
) {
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
