import fs from 'fs';
import path from 'path';
import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { sendMailAdapter } from '../adapters/mail.adapter';
import { LOCAL_UPLOADS_DIR } from '../adapters/storage.adapter';
import { createApp } from '../app';
import { runDailySlaDigest } from '../jobs/slaCron';

const app = createApp();
const createdFiles: string[] = [];

afterAll(() => {
  for (const filePath of createdFiles) {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
});

describe('Part 5 — Realtime, Upload Adapter, Mail Adapter & SLA Cron', () => {
  it('MailAdapter falls back cleanly when SMTP is not configured', async () => {
    const res = await sendMailAdapter({
      to: 'test@qlcv.vn',
      subject: 'Test Fallback',
      text: 'Hello QLCV'
    });
    expect(res.provider).toBe('CONSOLE_FALLBACK');
    expect(res.delivered).toBe(false);
  });

  it('Upload endpoint saves file locally via fallback and Notifications API works', async () => {
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@qlcv.vn', mat_khau: 'Qlcv@2026' });
    expect(loginRes.status).toBe(200);
    const token = (loginRes.body as { data: { accessToken: string } }).data.accessToken;

    const uploadRes = await request(app)
      .post('/api/v1/uploads')
      .set('Authorization', `Bearer ${token}`)
      .attach('file', Buffer.from('QLCV test attachment'), {
        filename: 'test-note.txt',
        contentType: 'text/plain'
      });

    expect(uploadRes.status).toBe(201);
    const uploadData = (uploadRes.body as { data: { url: string; storageProvider: string } }).data;
    expect(uploadData.storageProvider).toBe('LOCAL');
    expect(uploadData.url).toMatch(/^\/uploads\//);

    const diskPath = path.join(LOCAL_UPLOADS_DIR, path.basename(uploadData.url));
    expect(fs.existsSync(diskPath)).toBe(true);
    createdFiles.push(diskPath);

    const notifRes = await request(app)
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${token}`);
    expect(notifRes.status).toBe(200);

    const readAllRes = await request(app)
      .patch('/api/v1/notifications/read-all')
      .set('Authorization', `Bearer ${token}`);
    expect(readAllRes.status).toBe(200);
  });

  it('SLA Cron digest runs without errors', async () => {
    const digest = await runDailySlaDigest();
    expect(digest).toHaveProperty('overdueFound');
    expect(digest).toHaveProperty('newAlertsCreated');
  });
});
