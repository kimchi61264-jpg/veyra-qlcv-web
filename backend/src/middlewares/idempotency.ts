import { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/apiResponse';

const idempotencyStore = new Map<string, number>();
const TTL_MS = 30_000;

/**
 * Chống bấm đúp gửi trùng bản ghi (BR-16) qua Header Idempotency-Key
 */
export function idempotencyGuard(req: Request, _res: Response, next: NextFunction): void {
  const key = req.header('Idempotency-Key')?.trim();
  if (!key) {
    next();
    return;
  }

  const now = Date.now();
  // Dọn các key hết hạn
  for (const [k, exp] of idempotencyStore.entries()) {
    if (exp <= now) idempotencyStore.delete(k);
  }

  const scopedKey = `${req.user?.ma_nguoi_dung ?? 'anon'}:${req.method}:${req.originalUrl}:${key}`;
  if (idempotencyStore.has(scopedKey)) {
    next(new AppError('Yêu cầu này đang được xử lý hoặc đã được ghi nhận. Vui lòng không gửi lặp lại.', 409, 'DUPLICATE_REQUEST'));
    return;
  }

  idempotencyStore.set(scopedKey, now + TTL_MS);
  next();
}
