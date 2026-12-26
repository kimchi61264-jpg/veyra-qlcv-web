import { VaiTroHeThong } from '@prisma/client';
import { Router } from 'express';
import { authJwt, rbacGuard } from '../../middlewares/authJwt';
import { idempotencyGuard } from '../../middlewares/idempotency';
import { validateBody } from '../../middlewares/validateSchema';
import * as ctrl from './requests.controller';
import { createRequestSchema, intakeDecisionSchema, updateRequestSchema } from './requests.schema';

export const requestsRouter = Router();

requestsRouter.use(authJwt);

requestsRouter.get('/', ctrl.list);
requestsRouter.post('/', idempotencyGuard, validateBody(createRequestSchema), ctrl.create);
requestsRouter.patch('/:id', validateBody(updateRequestSchema), ctrl.update);
requestsRouter.delete('/:id', ctrl.cancel);
requestsRouter.post(
  '/:id/intake',
  rbacGuard([VaiTroHeThong.ADMIN, VaiTroHeThong.GIAM_DOC, VaiTroHeThong.TRUONG_PHONG]),
  validateBody(intakeDecisionSchema),
  ctrl.intake
);
