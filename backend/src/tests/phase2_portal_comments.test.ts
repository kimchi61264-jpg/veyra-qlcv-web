import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app';

const app = createApp();

describe('Phase 2 — Public Guest Portal, Task Comments & Schedules API', () => {
  it('Public Portal allows unauthenticated guest submission and tracking', async () => {
    const metaRes = await request(app).get('/api/v1/public/metadata');
    expect(metaRes.status).toBe(200);
    const workGroups = (
      metaRes.body as {
        data: { workGroups: Array<{ loai_cong_viecs: Array<{ ma_loai: string }> }> };
      }
    ).data.workGroups;
    const firstType = workGroups[0]?.loai_cong_viecs[0]?.ma_loai;
    expect(firstType).toBeTruthy();

    const submitRes = await request(app).post('/api/v1/public/requests').send({
      ten_khach_hang: 'Khách hàng Doanh nghiệp Test',
      email_khach_hang: 'khach.test@example.com',
      tieu_de: 'Yêu cầu hỗ trợ từ Public Portal',
      noi_dung: 'Cần kiểm tra hợp đồng dịch vụ tháng 12',
      ma_loai: firstType,
      muc_do_uu_tien: 'CAO'
    });
    expect(submitRes.status).toBe(201);
    const code = (submitRes.body as { data: { ma_yeu_cau: string } }).data.ma_yeu_cau;
    expect(code).toMatch(/^YC-/);

    const trackRes = await request(app).get(`/api/v1/public/requests/${code}`);
    expect(trackRes.status).toBe(200);
    const tracked = (trackRes.body as { data: { ma_yeu_cau: string; ten_khach_hang: string } }).data;
    expect(tracked.ma_yeu_cau).toBe(code);
    expect(tracked.ten_khach_hang).toBe('Khách hàng Doanh nghiệp Test');
  }, 15000);

  it('Task Comments & Schedules list/create/delete work cleanly', async () => {
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@qlcv.vn', mat_khau: 'Qlcv@2026' });
    expect(loginRes.status).toBe(200);
    const token = (loginRes.body as { data: { accessToken: string } }).data.accessToken;

    const tasksRes = await request(app)
      .get('/api/v1/planning/tasks')
      .set('Authorization', `Bearer ${token}`);
    expect(tasksRes.status).toBe(200);
    const firstTask = (tasksRes.body as { data: Array<{ ma_cong_viec: string }> }).data[0];
    expect(firstTask).toBeTruthy();

    const postCommentRes = await request(app)
      .post('/api/v1/tracking/comments')
      .set('Authorization', `Bearer ${token}`)
      .send({
        ma_cong_viec: firstTask.ma_cong_viec,
        noi_dung: 'Bình luận kiểm thử Phase 2'
      });
    expect(postCommentRes.status).toBe(201);

    const listCommentRes = await request(app)
      .get(`/api/v1/tracking/comments/${firstTask.ma_cong_viec}`)
      .set('Authorization', `Bearer ${token}`);
    expect(listCommentRes.status).toBe(200);
    const comments = (listCommentRes.body as { data: Array<{ noi_dung: string }> }).data;
    expect(comments.some((c) => c.noi_dung === 'Bình luận kiểm thử Phase 2')).toBe(true);

    const schedCreateRes = await request(app)
      .post('/api/v1/catalog/schedules')
      .set('Authorization', `Bearer ${token}`)
      .send({
        pham_vi: 'TOAN_CONG_TY',
        loai_ngay: 'NGHI_LE',
        tu_ngay: '2027-01-01',
        den_ngay: '2027-01-01',
        ghi_chu: 'Tết Dương Lịch Test'
      });
    expect(schedCreateRes.status).toBe(201);
    const maLich = (schedCreateRes.body as { data: { ma_lich: string } }).data.ma_lich;

    const schedListRes = await request(app)
      .get('/api/v1/catalog/schedules')
      .set('Authorization', `Bearer ${token}`);
    expect(schedListRes.status).toBe(200);

    const schedDelRes = await request(app)
      .delete(`/api/v1/catalog/schedules/${maLich}`)
      .set('Authorization', `Bearer ${token}`);
    expect(schedDelRes.status).toBe(200);
  }, 15000);
});
