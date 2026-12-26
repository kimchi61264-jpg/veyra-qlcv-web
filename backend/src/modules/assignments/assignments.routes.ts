import { VaiTroHeThong } from '@prisma/client';
import { Router } from 'express';
import { authJwt, rbacGuard } from '../../middlewares/authJwt';
import { idempotencyGuard } from '../../middlewares/idempotency';
import { validateBody } from '../../middlewares/validateSchema';
import * as ctrl from './assignments.controller';
import { assignTaskSchema, respondAssignmentSchema, transferAssignmentSchema } from './assignments.schema';

export const assignmentsRouter = Router();

assignmentsRouter.use(authJwt);

assignmentsRouter.get('/availability', ctrl.checkAvailability);
assignmentsRouter.get('/', ctrl.list);
assignmentsRouter.post(
  '/',
  rbacGuard([VaiTroHeThong.ADMIN, VaiTroHeThong.GIAM_DOC, VaiTroHeThong.TRUONG_PHONG]),
  idempotencyGuard,
  validateBody(assignTaskSchema),
  ctrl.assign
);
assignmentsRouter.patch('/:id/respond', validateBody(respondAssignmentSchema), ctrl.respond);
assignmentsRouter.post(
  '/:id/transfer',
  rbacGuard([VaiTroHeThong.ADMIN, VaiTroHeThong.GIAM_DOC, VaiTroHeThong.TRUONG_PHONG]),
  validateBody(transferAssignmentSchema),
  ctrl.transfer
);
assignmentsRouter.patch(
  '/:id/revoke',
  rbacGuard([VaiTroHeThong.ADMIN, VaiTroHeThong.GIAM_DOC, VaiTroHeThong.TRUONG_PHONG]),
  ctrl.revoke
);
