import { VaiTroHeThong } from '@prisma/client';
import { Router } from 'express';
import { authJwt, rbacGuard } from '../../middlewares/authJwt';
import * as ctrl from './reports.controller';

export const reportsRouter = Router();

reportsRouter.use(authJwt);

reportsRouter.get('/dashboard', ctrl.getDashboard);
reportsRouter.get(
  '/audit-logs',
  rbacGuard([VaiTroHeThong.ADMIN, VaiTroHeThong.GIAM_DOC]),
  ctrl.getAuditLogs
);
reportsRouter.get(
  '/export-csv',
  rbacGuard([VaiTroHeThong.ADMIN, VaiTroHeThong.GIAM_DOC, VaiTroHeThong.TRUONG_PHONG]),
  ctrl.exportCsv
);
