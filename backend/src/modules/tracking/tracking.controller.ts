import { NextFunction, Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import * as trackService from './tracking.service';

export async function getProgressHistory(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await trackService.listProgressHistory(String(req.params.maCongViec)));
  } catch (err) {
    next(err);
  }
}

export async function updateProgress(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await trackService.updateTaskProgress(req.user!, req.body), 201);
  } catch (err) {
    next(err);
  }
}

export async function reviewTask(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await trackService.reviewTaskCompletion(req.user!, String(req.params.maCongViec), req.body));
  } catch (err) {
    next(err);
  }
}

export async function reportIssue(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await trackService.reportIssue(req.user!, req.body), 201);
  } catch (err) {
    next(err);
  }
}

export async function getComments(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await trackService.listTaskComments(String(req.params.maCongViec)));
  } catch (err) {
    next(err);
  }
}

export async function postComment(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await trackService.addTaskComment(req.user!, req.body), 201);
  } catch (err) {
    next(err);
  }
}
