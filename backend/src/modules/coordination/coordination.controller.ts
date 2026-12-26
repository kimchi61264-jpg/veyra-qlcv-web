import { NextFunction, Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import * as coordService from './coordination.service';

export async function listIssues(_req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await coordService.listCoordinationIssues());
  } catch (err) {
    next(err);
  }
}

export async function execute(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await coordService.executeCoordination(req.user!, req.body));
  } catch (err) {
    next(err);
  }
}

export async function closeIssue(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(
      res,
      await coordService.closeCoordinationIssue(req.user!, String(req.params.id), req.body.ket_qua_khac_phuc)
    );
  } catch (err) {
    next(err);
  }
}

export async function scanSla(_req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await coordService.scanSlaAndOverdueTasks());
  } catch (err) {
    next(err);
  }
}
