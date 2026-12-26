import { Router } from 'express';
import multer from 'multer';
import { authJwt } from '../../middlewares/authJwt';
import { AppError } from '../../utils/apiResponse';
import {
  getNotificationsController,
  markAllReadController,
  markReadController,
  uploadFileController
} from './notifications.controller';

const ALLOWED_MIME = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/pdf',
  'text/plain',
  'text/csv',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new AppError(
          'Định dạng tệp không được hỗ trợ (chỉ nhận ảnh, PDF, Word, Excel, CSV, TXT)',
          400,
          'INVALID_FILE_TYPE'
        )
      );
    }
  }
});

export const notificationsRouter = Router();

notificationsRouter.use(authJwt);
notificationsRouter.get('/', getNotificationsController);
notificationsRouter.patch('/read-all', markAllReadController);
notificationsRouter.patch('/:id/read', markReadController);
notificationsRouter.post('/uploads', upload.single('file'), uploadFileController);

export const uploadsRouter = Router();
uploadsRouter.use(authJwt);
uploadsRouter.post('/', upload.single('file'), uploadFileController);
