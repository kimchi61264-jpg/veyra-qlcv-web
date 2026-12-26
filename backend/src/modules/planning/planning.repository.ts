import { Prisma, TrangThaiCongViec } from '@prisma/client';
import { prisma } from '../../config/prisma';

export const planningRepository = {
  findAllProjects() {
    return prisma.duAn.findMany({
      where: { deleted_at: null },
      include: {
        quan_ly: { select: { ma_nguoi_dung: true, ho_ten: true } },
        cong_viecs: {
          where: { deleted_at: null },
          select: { ma_cong_viec: true, trang_thai: true, deadline: true, phan_tram_hoan_thanh: true }
        }
      },
      orderBy: { created_at: 'desc' }
    });
  },

  insertProject(data: Prisma.DuAnUncheckedCreateInput) {
    return prisma.duAn.create({ data });
  },

  findTasksWithRelations(filters?: { ma_du_an?: string; trang_thai?: TrangThaiCongViec }) {
    return prisma.congViec.findMany({
      where: {
        deleted_at: null,
        ...(filters?.ma_du_an ? { ma_du_an: filters.ma_du_an } : {}),
        ...(filters?.trang_thai ? { trang_thai: filters.trang_thai } : {})
      },
      include: {
        du_an: { select: { ma_du_an: true, ten_du_an: true } },
        loai_cv: { select: { ma_loai: true, ten_loai: true } },
        phan_congs: {
          where: { deleted_at: null, trang_thai_nhan_viec: { notIn: ['DA_CHUYEN_GIAO', 'DA_THU_HOI'] } },
          include: { nguoi_dung: { select: { ma_nguoi_dung: true, ho_ten: true } } }
        },
        phu_thuoc_truoc: true
      },
      orderBy: [{ thu_tu_hien_thi: 'asc' }, { ngay_bat_dau_kh: 'asc' }]
    });
  }
};
