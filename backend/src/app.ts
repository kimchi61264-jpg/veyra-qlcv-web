import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { LOCAL_UPLOADS_DIR } from './adapters/storage.adapter';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler';
import { assignmentsRouter } from './modules/assignments/assignments.routes';
import { authRouter } from './modules/auth/auth.routes';
import { catalogRouter } from './modules/catalog/catalog.routes';
import { coordinationRouter } from './modules/coordination/coordination.routes';
import {
  notificationsRouter,
  uploadsRouter
} from './modules/notifications/notifications.routes';
import { publicRouter } from './modules/public/public.routes';
import { planningRouter } from './modules/planning/planning.routes';
import { reportsRouter } from './modules/reports/reports.routes';
import { requestsRouter } from './modules/requests/requests.routes';
import { trackingRouter } from './modules/tracking/tracking.routes';
import { sendSuccess } from './utils/apiResponse';

export function createApp() {
  const app = express();

  // 1. Bảo mật HTTP Headers & CORS Whitelist
  app.use(helmet());
  app.use(
    cors({
      origin: env.NODE_ENV === 'development' ? true : env.CLIENT_ORIGIN,
      credentials: true
    })
  );

  // 2. Giới hạn tần suất Request chống Brute-force / Spam
  app.use(
    '/api',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 500,
      standardHeaders: true,
      legacyHeaders: false
    })
  );

  // 3. Parse JSON & Cookie an toàn
  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());

  // 4. Health Check Endpoint
  app.get('/api/v1/health', (_req: Request, res: Response) => {
    return sendSuccess(res, {
      status: 'OK',
      service: 'QLCV Enterprise Backend',
      timezone: env.TZ,
      timestamp: new Date().toISOString()
    });
  });

  // 4.1. Đăng ký toàn bộ Module API (Phần 3, 4 & 5)
  app.use('/uploads', express.static(LOCAL_UPLOADS_DIR));
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/catalog', catalogRouter);
  app.use('/api/v1/requests', requestsRouter);
  app.use('/api/v1/planning', planningRouter);
  app.use('/api/v1/assignments', assignmentsRouter);
  app.use('/api/v1/tracking', trackingRouter);
  app.use('/api/v1/coordination', coordinationRouter);
  app.use('/api/v1/reports', reportsRouter);
  app.use('/api/v1/notifications', notificationsRouter);
  app.use('/api/v1/uploads', uploadsRouter);
  app.use('/api/v1/public', publicRouter);

  // 5. Bắt lỗi 404 & Lỗi tập trung
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
