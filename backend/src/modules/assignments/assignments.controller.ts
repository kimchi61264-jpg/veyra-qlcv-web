import { NextFunction, Request, Response } from 'express';
import { AppError, sendSuccess } from '../../utils/apiResponse';
import * as assignService from './assignments.service';

export async function checkAvailability(req: Request, res: Response, next: NextFunction) {
  try {
    const ma_nguoi_dung = String(req.query.ma_nguoi_dung || '');
    const tu_ngay = String(req.query.tu_ngay || '');
    const den_ngay = String(req.query.den_ngay || tu_ngay);
    const gio = Number(req.query.gio || 0);
    if (!ma_nguoi_dung || !tu_ngay) {
      throw new AppError('Thiếu tham số ma_nguoi_dung hoặc tu_ngay.', 400, 'BAD_REQUEST');
    }
    return sendSuccess(res, await assignService.checkStaffAvailability(ma_nguoi_dung, tu_ngay, den_ngay, gio));
  } catch (err) {
    next(err);
  }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await assignService.listAssignments(req.user!));
  } catch (err) {
    next(err);
  }
}

export async function assign(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await assignService.assignTaskRACI(req.user!, req.body), 201);
  } catch (err) {
    next(err);
  }
}

export async function respond(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await assignService.respondToAssignment(req.user!, String(req.params.id), req.body));
  } catch (err) {
    next(err);
  }
}

export async function transfer(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await assignService.transferAssignment(req.user!, String(req.params.id), req.body));
  } catch (err) {
    next(err);
  }
}

export async function revoke(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await assignService.revokeAssignment(req.user!, String(req.params.id)));
  } catch (err) {
    next(err);
  }
}
