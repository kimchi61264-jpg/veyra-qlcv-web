import { NextFunction, Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import * as rptService from './reports.service';

export async function getDashboard(_req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await rptService.getDashboardSummary());
  } catch (err) {
    next(err);
  }
}

export async function getAuditLogs(req: Request, res: Response, next: NextFunction) {
  try {
    const limit = Number(req.query.limit || 50);
    return sendSuccess(res, await rptService.listAuditLogs(limit));
  } catch (err) {
    next(err);
  }
}

export async function exportCsv(_req: Request, res: Response, next: NextFunction) {
  try {
    const csv = await rptService.exportTasksCsv();
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="BaoCao_CongViec.csv"');
    return res.status(200).send(csv);
  } catch (err) {
    next(err);
  }
}
