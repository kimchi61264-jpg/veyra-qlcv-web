import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { TrangThaiTaiKhoan, VaiTroHeThong } from '@prisma/client';
import { env } from '../config/env';

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    nguoiDung: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn()
    },
    phienDangNhap: {
      create: vi.fn(),
      findFirst: vi.fn(),
      deleteMany: vi.fn()
    },
    phongBan: {
      findMany: vi.fn(),
      create: vi.fn()
    },
    nhomCongViec: {
      findMany: vi.fn()
    },
    loaiCongViec: {
      findMany: vi.fn()
    },
    cauHinhHeThong: {
      findMany: vi.fn(),
      update: vi.fn()
    },
    lichLamViecNgayNghi: {
      create: vi.fn()
    },
    nhatKyHeThong: {
      create: vi.fn()
    },
    $transaction: vi.fn(async (ops: Promise<unknown>[]) => Promise.all(ops))
  }
}));

vi.mock('../config/prisma', () => ({ prisma: mockPrisma }));

import { createApp } from '../app';

describe('Phần 3 - Kiểm thử Auth (UC01-UC05), RBAC (BR-01) & Catalog (UC05b-UC08)', () => {
  const app = createApp();

  beforeEach(() => {
    vi.clearAllMocks();
    mockPrisma.nhatKyHeThong.create.mockResolvedValue({});
  });

  it('UC01: Đăng ký tài khoản mới thành công, mật khẩu không trả về trong JSON', async () => {
    mockPrisma.nguoiDung.findUnique.mockResolvedValue(null);
    mockPrisma.nguoiDung.create.mockResolvedValue({
      ma_nguoi_dung: 'NV-TEST01',
      ho_ten: 'Nguyễn Văn Test',
      email: 'test@qlcv.vn',
      vai_tro_he_thong: VaiTroHeThong.NGUOI_YEU_CAU
    });

    const res = await request(app).post('/api/v1/auth/register').send({
      ho_ten: 'Nguyễn Văn Test',
      email: 'test@qlcv.vn',
      mat_khau: 'MatKhau@123'
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.vai_tro_he_thong).toBe('NGUOI_YEU_CAU');
    expect(res.body.data.mat_khau_hash).toBeUndefined();
  });

  it('UC02 & BR-01: Đăng nhập sai mật khẩu trả 401; tài khoản bị KHOA trả 403', async () => {
    const hash = await bcrypt.hash('Dung@123', 10);
    mockPrisma.nguoiDung.findFirst.mockResolvedValue({
      ma_nguoi_dung: 'NV-004',
      ho_ten: 'Lê Hoàng Nam',
      email: 'nam.lh@qlcv.vn',
      mat_khau_hash: hash,
      vai_tro_he_thong: VaiTroHeThong.NHAN_VIEN,
      ma_phong_ban: 'PB-IT',
      trang_thai: TrangThaiTaiKhoan.KHOA
    });

    const wrongPass = await request(app).post('/api/v1/auth/login').send({
      email: 'nam.lh@qlcv.vn',
      mat_khau: 'Sai@123'
    });
    expect(wrongPass.status).toBe(401);

    const lockedRes = await request(app).post('/api/v1/auth/login').send({
      email: 'nam.lh@qlcv.vn',
      mat_khau: 'Dung@123'
    });
    expect(lockedRes.status).toBe(403);
    expect(lockedRes.body.error.code).toBe('ACCOUNT_LOCKED');
  });

  it('UC02: Đăng nhập hợp lệ trả AccessToken + HttpOnly Cookie refreshToken', async () => {
    const hash = await bcrypt.hash('Qlcv@2026', 10);
    mockPrisma.nguoiDung.findFirst.mockResolvedValue({
      ma_nguoi_dung: 'NV-001',
      ho_ten: 'Admin',
      email: 'admin@qlcv.vn',
      mat_khau_hash: hash,
      vai_tro_he_thong: VaiTroHeThong.ADMIN,
      ma_phong_ban: 'PB-BGD',
      trang_thai: TrangThaiTaiKhoan.HOAT_DONG
    });
    mockPrisma.phienDangNhap.create.mockResolvedValue({});

    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@qlcv.vn',
      mat_khau: 'Qlcv@2026'
    });

    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeTruthy();
    expect(res.headers['set-cookie']?.[0]).toContain('HttpOnly');
  });

  it('RBAC (401 & 403): Chưa đăng nhập bị chặn 401; Nhân viên gọi API tạo User của Admin bị chặn 403', async () => {
    const noToken = await request(app).get('/api/v1/catalog/users');
    expect(noToken.status).toBe(401);

    const staffToken = jwt.sign({ sub: 'NV-004' }, env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
    mockPrisma.nguoiDung.findFirst.mockResolvedValue({
      ma_nguoi_dung: 'NV-004',
      email: 'nam.lh@qlcv.vn',
      ho_ten: 'Lê Hoàng Nam',
      vai_tro_he_thong: VaiTroHeThong.NHAN_VIEN,
      ma_phong_ban: 'PB-IT',
      trang_thai: TrangThaiTaiKhoan.HOAT_DONG
    });

    const forbidden = await request(app)
      .post('/api/v1/catalog/users')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        ho_ten: 'Fake Admin',
        email: 'fake@qlcv.vn',
        mat_khau: '123456',
        vai_tro_he_thong: 'ADMIN'
      });

    expect(forbidden.status).toBe(403);
    expect(forbidden.body.error.code).toBe('FORBIDDEN');
  });

  it('UC08 & BR-06: Nhân viên không được tạo lịch cho người khác hoặc lịch toàn công ty (403)', async () => {
    const staffToken = jwt.sign({ sub: 'NV-004' }, env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
    mockPrisma.nguoiDung.findFirst.mockResolvedValue({
      ma_nguoi_dung: 'NV-004',
      email: 'nam.lh@qlcv.vn',
      ho_ten: 'Lê Hoàng Nam',
      vai_tro_he_thong: VaiTroHeThong.NHAN_VIEN,
      ma_phong_ban: 'PB-IT',
      trang_thai: TrangThaiTaiKhoan.HOAT_DONG
    });

    const res = await request(app)
      .post('/api/v1/catalog/schedules')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        pham_vi: 'TOAN_CONG_TY',
        loai_ngay: 'NGHI_LE',
        tu_ngay: '2027-01-01',
        den_ngay: '2027-01-01',
        gio_dieu_chinh_ngay: 0
      });

    expect(res.status).toBe(403);
  });
});
