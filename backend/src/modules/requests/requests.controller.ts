import { TrangThaiYeuCau } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import * as reqService from './requests.service';

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const trang_thai = req.query.trang_thai as TrangThaiYeuCau | undefined;
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    return sendSuccess(res, await reqService.listRequests(req.user!, { trang_thai, search }));
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await reqService.createRequest(req.user!, req.body), 201);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await reqService.updateOrCancelRequest(req.user!, String(req.params.id), req.body, false));
  } catch (err) {
    next(err);
  }
}

export async function cancel(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await reqService.updateOrCancelRequest(req.user!, String(req.params.id), {}, true));
  } catch (err) {
    next(err);
  }
}

export async function intake(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await reqService.processRequestIntake(req.user!, String(req.params.id), req.body));
  } catch (err) {
    next(err);
  }
}
