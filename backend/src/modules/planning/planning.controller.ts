import { TrangThaiCongViec } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import * as planService from './planning.service';

export async function getProjects(_req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await planService.listProjects());
  } catch (err) {
    next(err);
  }
}

export async function createProject(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await planService.createProject(req.user!, req.body), 201);
  } catch (err) {
    next(err);
  }
}

export async function getTasks(req: Request, res: Response, next: NextFunction) {
  try {
    const ma_du_an = typeof req.query.ma_du_an === 'string' ? req.query.ma_du_an : undefined;
    const trang_thai = req.query.trang_thai as TrangThaiCongViec | undefined;
    return sendSuccess(res, await planService.listTasks({ ma_du_an, trang_thai }));
  } catch (err) {
    next(err);
  }
}

export async function createTask(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await planService.createTaskWBS(req.user!, req.body), 201);
  } catch (err) {
    next(err);
  }
}

export async function createDependency(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await planService.addTaskDependency(req.user!, req.body), 201);
  } catch (err) {
    next(err);
  }
}

export async function deleteTask(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await planService.softDeleteTask(req.user!, String(req.params.id)));
  } catch (err) {
    next(err);
  }
}
