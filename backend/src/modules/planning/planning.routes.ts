import { VaiTroHeThong } from '@prisma/client';
import { Router } from 'express';
import { authJwt, rbacGuard } from '../../middlewares/authJwt';
import { idempotencyGuard } from '../../middlewares/idempotency';
import { validateBody } from '../../middlewares/validateSchema';
import * as ctrl from './planning.controller';
import { createDependencySchema, createProjectSchema, createTaskSchema } from './planning.schema';

export const planningRouter = Router();

planningRouter.use(authJwt);

planningRouter.get('/projects', ctrl.getProjects);
planningRouter.post(
  '/projects',
  rbacGuard([VaiTroHeThong.ADMIN, VaiTroHeThong.GIAM_DOC, VaiTroHeThong.TRUONG_PHONG]),
  idempotencyGuard,
  validateBody(createProjectSchema),
  ctrl.createProject
);

planningRouter.get('/tasks', ctrl.getTasks);
planningRouter.post(
  '/tasks',
  rbacGuard([VaiTroHeThong.ADMIN, VaiTroHeThong.GIAM_DOC, VaiTroHeThong.TRUONG_PHONG]),
  idempotencyGuard,
  validateBody(createTaskSchema),
  ctrl.createTask
);
planningRouter.delete(
  '/tasks/:id',
  rbacGuard([VaiTroHeThong.ADMIN, VaiTroHeThong.GIAM_DOC, VaiTroHeThong.TRUONG_PHONG]),
  ctrl.deleteTask
);

planningRouter.post(
  '/dependencies',
  rbacGuard([VaiTroHeThong.ADMIN, VaiTroHeThong.GIAM_DOC, VaiTroHeThong.TRUONG_PHONG]),
  validateBody(createDependencySchema),
  ctrl.createDependency
);
