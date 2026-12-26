import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app';

const app = createApp();

describe('E2E Workflow — Full Enterprise Lifecycle (Portal -> Intake -> WBS -> RACI -> Execute -> Review -> Dashboard)', () => {
  it('completes a full end-to-end work lifecycle cleanly', async () => {
    // 1. Public Portal: Guest submits a request
    const pubMeta = await request(app).get('/api/v1/public/metadata');
    expect(pubMeta.status).toBe(200);
    const workGroups = (
      pubMeta.body as {
        data: { workGroups: Array<{ loai_cong_viecs: Array<{ ma_loai: string }> }> };
      }
    ).data.workGroups;
    const maLoai = workGroups[0].loai_cong_viecs[0].ma_loai;

    const guestRes = await request(app).post('/api/v1/public/requests').send({
      ten_khach_hang: 'Công ty E2E Test',
      email_khach_hang: 'e2e.guest@example.com',
      tieu_de: 'Yêu cầu E2E kiểm thử vòng đời đầy đủ',
      noi_dung: 'Kiểm thử toàn bộ luồng nghiệp vụ từ khách hàng đến báo cáo KPI',
      ma_loai: maLoai,
      muc_do_uu_tien: 'CAO'
    });
    expect(guestRes.status).toBe(201);
    const maYeuCau = (guestRes.body as { data: { ma_yeu_cau: string } }).data.ma_yeu_cau;

    // 2. Manager logs in
    const mgrLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'truongphong.it@qlcv.vn', mat_khau: 'Qlcv@2026' });
    expect(mgrLogin.status).toBe(200);
    const mgrToken = (mgrLogin.body as { data: { accessToken: string } }).data.accessToken;

    const projRes = await request(app)
      .get('/api/v1/planning/projects')
      .set('Authorization', `Bearer ${mgrToken}`);
    expect(projRes.status).toBe(200);
    const maDuAn = (projRes.body as { data: Array<{ ma_du_an: string }> }).data[0].ma_du_an;

    // 3. Manager approves request & auto-creates WBS task
    const intakeRes = await request(app)
      .post(`/api/v1/requests/${maYeuCau}/intake`)
      .set('Authorization', `Bearer ${mgrToken}`)
      .send({
        trang_thai: 'DA_TIEP_NHAN',
        phan_hoi_tham_dinh: 'Đã tiếp nhận và đưa vào kế hoạch E2E',
        create_task_now: true,
        ma_du_an: maDuAn,
        duration_ngay: 3,
        gio_du_kien_kh: 16
      });
    expect(intakeRes.status).toBe(200);
    const parentTaskId = (
      intakeRes.body as { data: { createdTask?: { ma_cong_viec: string } } }
    ).data.createdTask?.ma_cong_viec;
    expect(parentTaskId).toBeTruthy();

    // 4. Guest tracks ticket via Public Portal
    const trackRes = await request(app).get(`/api/v1/public/requests/${maYeuCau}`);
    expect(trackRes.status).toBe(200);
    const tracked = (
      trackRes.body as { data: { trang_thai: string; cong_viecs: Array<{ ma_cong_viec: string }> } }
    ).data;
    expect(tracked.trang_thai).toBe('DANG_TRIEN_KHAI');
    expect(tracked.cong_viecs.some((c) => c.ma_cong_viec === parentTaskId)).toBe(true);

    // 5. Manager creates a Subtask under parentTaskId
    const today = new Date();
    const startStr = today.toISOString().slice(0, 10);
    const endDate = new Date(today.getTime() + 2 * 86400000);
    const endStr = endDate.toISOString().slice(0, 10);

    const subRes = await request(app)
      .post('/api/v1/planning/tasks')
      .set('Authorization', `Bearer ${mgrToken}`)
      .send({
        ma_du_an: maDuAn,
        ma_cong_viec_cha: parentTaskId,
        cap_do: 'SUBTASK',
        ten_cong_viec: 'Subtask E2E Thực thi',
        ma_loai: maLoai,
        muc_do_uu_tien: 'CAO',
        ngay_bat_dau_kh: startStr,
        duration_ngay: 2,
        deadline: endStr,
        gio_du_kien_kh: 8
      });
    expect(subRes.status).toBe(201);
    const subtaskId = (subRes.body as { data: { ma_cong_viec: string } }).data.ma_cong_viec;

    // 6. Manager assigns Subtask to Staff (nam.lh@qlcv.vn)
    const usersRes = await request(app)
      .get('/api/v1/catalog/users')
      .set('Authorization', `Bearer ${mgrToken}`);
    const namUser = (usersRes.body as { data: Array<{ ma_nguoi_dung: string; email: string }> }).data.find(
      (u) => u.email === 'nam.lh@qlcv.vn'
    );
    expect(namUser).toBeTruthy();

    const assignRes = await request(app)
      .post('/api/v1/assignments')
      .set('Authorization', `Bearer ${mgrToken}`)
      .send({
        ma_cong_viec: subtaskId,
        hinh_thuc_giao: 'CA_NHAN',
        ma_nguoi_dung: namUser!.ma_nguoi_dung,
        vai_tro_trong_task: 'PHU_TRACH_CHINH',
        trach_nhiem_cu_the: 'Thực hiện và nộp kết quả E2E',
        gio_phan_bo: 4,
        tu_ngay: startStr,
        den_ngay: endStr,
        allow_overload_override: true
      });
    expect(assignRes.status).toBe(201);
    const maPhanCong = (
      assignRes.body as { data: { assignment: { ma_phan_cong: string } } }
    ).data.assignment.ma_phan_cong;

    // 7. Staff logs in, confirms, comments, and submits 100% for review
    const staffLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'nam.lh@qlcv.vn', mat_khau: 'Qlcv@2026' });
    expect(staffLogin.status).toBe(200);
    const staffToken = (staffLogin.body as { data: { accessToken: string } }).data.accessToken;

    const confirmRes = await request(app)
      .patch(`/api/v1/assignments/${maPhanCong}/respond`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ trang_thai_nhan_viec: 'DA_NHAN_VIEC' });
    expect(confirmRes.status).toBe(200);

    const commentRes = await request(app)
      .post('/api/v1/tracking/comments')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ ma_cong_viec: subtaskId, noi_dung: 'Em đã nhận việc và đang triển khai' });
    expect(commentRes.status).toBe(201);

    const progRes = await request(app)
      .post('/api/v1/tracking/progress')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        ma_cong_viec: subtaskId,
        phan_tram_moi: 100,
        so_gio_thuc_te: 4,
        noi_dung_ket_qua: 'Đã hoàn tất 100% đầu việc E2E',
        link_minh_chung: '/uploads/e2e-proof.pdf',
        de_nghi_nghiem_thu: true
      });
    expect(progRes.status).toBe(201);

    // 8. Manager approves Subtask completion
    const reviewRes = await request(app)
      .post(`/api/v1/tracking/review/${subtaskId}`)
      .set('Authorization', `Bearer ${mgrToken}`)
      .send({ ket_qua_duyet: 'DAT', nhan_xet_duyet: 'Đạt chuẩn E2E' });
    expect(reviewRes.status).toBe(200);

    // 9. Verify Dashboard KPI & Audit Logs
    const dashRes = await request(app)
      .get('/api/v1/reports/dashboard')
      .set('Authorization', `Bearer ${mgrToken}`);
    expect(dashRes.status).toBe(200);
    const kpi = (dashRes.body as { data: { kpi: { completedTasks: number } } }).data.kpi;
    expect(kpi.completedTasks).toBeGreaterThanOrEqual(1);
  }, 30000);
});
