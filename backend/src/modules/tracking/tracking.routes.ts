import { Router } from 'express';
import { authJwt } from '../../middlewares/authJwt';
import { idempotencyGuard } from '../../middlewares/idempotency';
import { validateBody } from '../../middlewares/validateSchema';
import * as ctrl from './tracking.controller';
import {
  createCommentSchema,
  reportIssueSchema,
  reviewTaskSchema,
  updateProgressSchema
} from './tracking.schema';

export const trackingRouter = Router();

trackingRouter.use(authJwt);

trackingRouter.get('/progress/:maCongViec', ctrl.getProgressHistory);
trackingRouter.post('/progress', idempotencyGuard, validateBody(updateProgressSchema), ctrl.updateProgress);
trackingRouter.post('/review/:maCongViec', validateBody(reviewTaskSchema), ctrl.reviewTask);
trackingRouter.post('/issues', idempotencyGuard, validateBody(reportIssueSchema), ctrl.reportIssue);
trackingRouter.get('/comments/:maCongViec', ctrl.getComments);
trackingRouter.post('/comments', validateBody(createCommentSchema), ctrl.postComment);
