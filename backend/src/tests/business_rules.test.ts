import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import {
  CapDoCongViec,
  LoaiQuanHePhuThuoc,
  TrangThaiCongViec,
  TrangThaiTaiKhoan,
  TrangThaiYeuCau,
  VaiTroHeThong,
  VaiTroTrongTask
} from '@prisma/client';
import { env } from '../config/env';
import {
  calculateEndDateWorkingDays,
  hasDependencyCycle,
  validateDependencyDates
} from '../utils/workingDays';

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    nguoiDung: { findFirst: vi.fn(), findUnique: vi.fn(), findMany: vi.fn() },
    loaiCongViec: { findFirst: vi.fn() },
    yeuCauCongViec: { findFirst: vi.fn(), create: vi.fn(), update: vi.fn(), updateMany: vi.fn(), findMany: vi.fn() },
    lichLamViecNgayNghi: { findMany: vi.fn() },
    congViec: { findFirst: vi.fn(), findUnique: vi.fn(), findMany: vi.fn(), create: vi.fn(), update: vi.fn() },
    phuThuocCongViec: { findMany: vi.fn(), create: vi.fn() },
    phanCong: { findMany: vi.fn(), findFirst: vi.fn(), create: vi.fn(), update: vi.fn() },
    nhatKyTienDo: { findFirst: vi.fn(), findMany: vi.fn(), create: vi.fn(), update: vi.fn() },
    vanDeDieuPhoi: { findFirst: vi.fn(), findMany: vi.fn(), create: vi.fn(), update: vi.fn(), count: vi.fn() },
    tepDinhKem: { findFirst: vi.fn(), create: vi.fn() },
    cauHinhHeThong: { findUnique: vi.fn() },
    duAn: { findMany: vi.fn(), update: vi.fn(), create: vi.fn() },
    nhatKyHeThong: { create: vi.fn(), findMany: vi.fn() },
    $transaction: vi.fn()
  }
}));

mockPrisma.$transaction.mockImplementation(async (arg: unknown) => {
  if (typeof arg === 'function') {
    return (arg as (tx: typeof mockPrisma) => Promise<unknown>)(mockPrisma);
  }
  return Promise.all(arg as Promise<unknown>[]);
});

vi.mock('../config/prisma', () => ({ prisma: mockPrisma }));

import { createApp } from '../app';

describe('Phần 4 - Kiểm thử thuật toán & 17 Quy tắc nghiệp vụ (BR-01..BR-17)', () => {
  const app = createApp();
  const managerToken = jwt.sign({ sub: 'NV-003' }, env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
  const staffToken = jwt.sign({ sub: 'NV-004' }, env.JWT_ACCESS_SECRET, { expiresIn: '15m' });

  beforeEach(() => {
    vi.clearAllMocks();
    mockPrisma.nhatKyHeThong.create.mockResolvedValue({});
    mockPrisma.lichLamViecNgayNghi.findMany.mockResolvedValue([]);
    mockPrisma.cauHinhHeThong.findUnique.mockResolvedValue({ gia_tri: '100' });
  });

  it('BR-06 Algorithm: Tính ngày kết thúc bỏ qua Thứ 7, CN và Ngày nghỉ lễ công ty', () => {
    // 2026-12-18 là Thứ 6; Duration = 2 ngày làm việc -> bỏ T7 (19/12), CN (20/12), Lễ (21/12) -> Thứ 3 (22/12)
    const holidays = new Set(['2026-12-21']);
    const end = calculateEndDateWorkingDays(new Date('2026-12-18'), 2, holidays);
    expect(end.toISOString().slice(0, 10)).toBe('2026-12-22');
  });

  it('BR-05 Algorithm: DFS phát hiện phụ thuộc vòng tròn & kiểm tra ràng buộc FS', () => {
    const edges = [
      { ma_cong_viec_truoc: 'CV-1', ma_cong_viec_sau: 'CV-2' },
      { ma_cong_viec_truoc: 'CV-2', ma_cong_viec_sau: 'CV-3' }
    ];
    expect(hasDependencyCycle(edges, 'CV-3', 'CV-1')).toBe(true);
    expect(hasDependencyCycle(edges, 'CV-3', 'CV-4')).toBe(false);

    const errFS = validateDependencyDates(
      LoaiQuanHePhuThuoc.FS,
      new Date('2026-12-01'),
      new Date('2026-12-05'),
      new Date('2026-12-03'),
      new Date('2026-12-07')
    );
    expect(errFS).toContain('Vi phạm quan hệ FS');
  });

  it('BR-02: Chặn tạo công việc WBS từ phiếu yêu cầu chưa được tiếp nhận', async () => {
    mockPrisma.nguoiDung.findFirst.mockResolvedValue({
      ma_nguoi_dung: 'NV-003',
      email: 'truongphong.it@qlcv.vn',
      ho_ten: 'Trần Minh Quân',
      vai_tro_he_thong: VaiTroHeThong.TRUONG_PHONG,
      ma_phong_ban: 'PB-IT',
      trang_thai: TrangThaiTaiKhoan.HOAT_DONG
    });
    mockPrisma.yeuCauCongViec.findFirst.mockResolvedValue({
      ma_yeu_cau: 'YC-0002',
      trang_thai: TrangThaiYeuCau.CHO_TIEP_NHAN
    });

    const res = await request(app)
      .post('/api/v1/planning/tasks')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        ma_yeu_cau: 'YC-0002',
        ten_cong_viec: 'Làm trái quy trình',
        ma_loai: 'LCV-001',
        ngay_bat_dau_kh: '2026-12-20',
        duration_ngay: 2,
        deadline: '2026-12-25',
        gio_du_kien_kh: 8
      });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('REQUEST_NOT_ACCEPTED');
  });

  it('BR-04: Chặn Subtask không có Task cha hoặc gắn dưới Milestone', async () => {
    mockPrisma.nguoiDung.findFirst.mockResolvedValue({
      ma_nguoi_dung: 'NV-003',
      email: 'truongphong.it@qlcv.vn',
      ho_ten: 'Trần Minh Quân',
      vai_tro_he_thong: VaiTroHeThong.TRUONG_PHONG,
      ma_phong_ban: 'PB-IT',
      trang_thai: TrangThaiTaiKhoan.HOAT_DONG
    });
    mockPrisma.congViec.findFirst.mockResolvedValue({
      ma_cong_viec: 'CV-0004',
      cap_do: CapDoCongViec.MILESTONE
    });

    const res = await request(app)
      .post('/api/v1/planning/tasks')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        cap_do: 'SUBTASK',
        ma_cong_viec_cha: 'CV-0004',
        ten_cong_viec: 'Subtask dưới Milestone',
        ma_loai: 'LCV-001',
        ngay_bat_dau_kh: '2026-12-20',
        duration_ngay: 2,
        deadline: '2026-12-25',
        gio_du_kien_kh: 8
      });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_PARENT_LEVEL');
  });

  it('BR-08 & BR-09: Chặn giao việc khi quá tải (>100%) nếu không xác nhận override', async () => {
    mockPrisma.nguoiDung.findFirst
      .mockResolvedValueOnce({
        ma_nguoi_dung: 'NV-003',
        email: 'truongphong.it@qlcv.vn',
        ho_ten: 'Trần Minh Quân',
        vai_tro_he_thong: VaiTroHeThong.TRUONG_PHONG,
        ma_phong_ban: 'PB-IT',
        trang_thai: TrangThaiTaiKhoan.HOAT_DONG
      })
      .mockResolvedValue({
        ma_nguoi_dung: 'NV-004',
        ho_ten: 'Lê Hoàng Nam',
        gio_lam_chuan_ngay: 8,
        ma_phong_ban: 'PB-IT',
        trang_thai: TrangThaiTaiKhoan.HOAT_DONG
      });

    mockPrisma.congViec.findFirst.mockResolvedValue({
      ma_cong_viec: 'CV-0002',
      cap_do: CapDoCongViec.TASK,
      gio_du_kien_kh: 40,
      trang_thai: TrangThaiCongViec.MOI_TAO
    });
    mockPrisma.phanCong.findMany.mockResolvedValue([]);

    // Từ 2026-12-21 đến 2026-12-22 là 2 ngày = 16h khả dụng -> giao 24h = 150% quá tải!
    const res = await request(app)
      .post('/api/v1/assignments')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        ma_cong_viec: 'CV-0002',
        ma_nguoi_dung: 'NV-004',
        vai_tro_trong_task: VaiTroTrongTask.PHU_TRACH_CHINH,
        trach_nhiem_cu_the: 'Code module',
        gio_phan_bo: 24,
        tu_ngay: '2026-12-21',
        den_ngay: '2026-12-22'
      });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CAPACITY_CONFLICT');
  });

  it('BR-11 & BR-12: Chặn nộp 100% thiếu minh chứng; Chặn Nhân viên tự duyệt hoàn thành', async () => {
    mockPrisma.nguoiDung.findFirst.mockResolvedValue({
      ma_nguoi_dung: 'NV-004',
      email: 'nam.lh@qlcv.vn',
      ho_ten: 'Lê Hoàng Nam',
      vai_tro_he_thong: VaiTroHeThong.NHAN_VIEN,
      ma_phong_ban: 'PB-IT',
      trang_thai: TrangThaiTaiKhoan.HOAT_DONG
    });
    mockPrisma.congViec.findFirst.mockResolvedValue({
      ma_cong_viec: 'CV-0003',
      trang_thai: TrangThaiCongViec.DANG_THUC_HIEN,
      subtasks: [],
      phan_congs: [{ ma_nguoi_dung: 'NV-004', vai_tro_trong_task: VaiTroTrongTask.PHU_TRACH_CHINH }]
    });
    mockPrisma.tepDinhKem.findFirst.mockResolvedValue(null);

    const noEvidence = await request(app)
      .post('/api/v1/tracking/progress')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        ma_cong_viec: 'CV-0003',
        phan_tram_moi: 100,
        so_gio_thuc_te: 4,
        noi_dung_ket_qua: 'Đã làm xong',
        de_nghi_nghiem_thu: true
      });
    expect(noEvidence.status).toBe(400);
    expect(noEvidence.body.error.code).toBe('EVIDENCE_REQUIRED');

    const selfReview = await request(app)
      .post('/api/v1/tracking/review/CV-0003')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ ket_qua_duyet: 'DAT' });
    expect(selfReview.status).toBe(403);
  });

  it('BR-16 Idempotency: Gửi trùng Idempotency-Key liên tiếp bị chặn 409', async () => {
    mockPrisma.nguoiDung.findFirst.mockResolvedValue({
      ma_nguoi_dung: 'NV-004',
      email: 'nam.lh@qlcv.vn',
      ho_ten: 'Lê Hoàng Nam',
      vai_tro_he_thong: VaiTroHeThong.NHAN_VIEN,
      ma_phong_ban: 'PB-IT',
      trang_thai: TrangThaiTaiKhoan.HOAT_DONG
    });
    mockPrisma.loaiCongViec.findFirst.mockResolvedValue({ ma_loai: 'LCV-001' });
    mockPrisma.yeuCauCongViec.create.mockResolvedValue({
      ma_yeu_cau: 'YC-999',
      tieu_de: 'Test trùng lặp',
      muc_do_uu_tien: 'CAO'
    });

    const key = 'KEY_DUP_12345';
    const r1 = await request(app)
      .post('/api/v1/requests')
      .set('Authorization', `Bearer ${staffToken}`)
      .set('Idempotency-Key', key)
      .send({
        nguon_yeu_cau: 'Nội bộ',
        tieu_de: 'Test trùng lặp',
        noi_dung: 'Kiểm tra chống bấm đúp',
        ma_loai: 'LCV-001'
      });
    expect(r1.status).toBe(201);

    const r2 = await request(app)
      .post('/api/v1/requests')
      .set('Authorization', `Bearer ${staffToken}`)
      .set('Idempotency-Key', key)
      .send({
        nguon_yeu_cau: 'Nội bộ',
        tieu_de: 'Test trùng lặp',
        noi_dung: 'Kiểm tra chống bấm đúp',
        ma_loai: 'LCV-001'
      });
    expect(r2.status).toBe(409);
    expect(r2.body.error.code).toBe('DUPLICATE_REQUEST');
  });
});
