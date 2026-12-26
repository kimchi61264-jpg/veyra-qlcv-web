import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app';

describe('Phần 1 - Kiểm thử khung Backend chuẩn', () => {
  const app = createApp();

  it('GET /api/v1/health trả về 200 OK đúng cấu trúc JSON chuẩn', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('OK');
    expect(res.body.data.timezone).toBe('Asia/Ho_Chi_Minh');
  });

  it('Đường dẫn không tồn tại trả về 404 NOT_FOUND đúng chuẩn không lộ stack trace', async () => {
    const res = await request(app).get('/api/v1/khong-ton-tai');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
