import { describe, it, expect } from 'vitest';
import { Prisma } from '@prisma/client';

describe('Phần 2 - Kiểm thử cấu trúc Database 17 bảng (Prisma Schema 3NF)', () => {
  it('Prisma DMMF phải chứa đầy đủ 17 bảng đúng tên tiếng Việt chuẩn hóa', () => {
    const expectedModels = [
      'PhongBan',
      'NguoiDung',
      'PhienDangNhap',
      'CauHinhHeThong',
      'NhomCongViec',
      'LoaiCongViec',
      'LichLamViecNgayNghi',
      'YeuCauCongViec',
      'DuAn',
      'CongViec',
      'PhuThuocCongViec',
      'PhanCong',
      'NhatKyTienDo',
      'VanDeDieuPhoi',
      'TepDinhKem',
      'ThongBao',
      'NhatKyHeThong',
      'BinhLuanCongViec'
    ];

    const modelNames = Prisma.dmmf.datamodel.models.map((m) => m.name);
    expect(modelNames.length).toBe(18);
    for (const expected of expectedModels) {
      expect(modelNames).toContain(expected);
    }
  });

  it('Các bảng nghiệp vụ cốt lõi phải có cột xóa mềm deleted_at', () => {
    const softDeleteModels = [
      'PhongBan',
      'NguoiDung',
      'NhomCongViec',
      'LoaiCongViec',
      'LichLamViecNgayNghi',
      'YeuCauCongViec',
      'DuAn',
      'CongViec',
      'PhanCong',
      'VanDeDieuPhoi',
      'TepDinhKem'
    ];

    for (const name of softDeleteModels) {
      const model = Prisma.dmmf.datamodel.models.find((m) => m.name === name);
      expect(model).toBeDefined();
      const fieldNames = model!.fields.map((f) => f.name);
      expect(fieldNames).toContain('deleted_at');
    }
  });
});
