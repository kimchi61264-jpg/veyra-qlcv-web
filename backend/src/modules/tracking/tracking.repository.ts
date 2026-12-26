import { prisma } from '../../config/prisma';

export const trackingRepository = {
  findProgressHistory(ma_cong_viec: string) {
    return prisma.nhatKyTienDo.findMany({
      where: { ma_cong_viec },
      include: {
        nguoi_cap_nhat: { select: { ma_nguoi_dung: true, ho_ten: true } },
        nguoi_duyet: { select: { ma_nguoi_dung: true, ho_ten: true } }
      },
      orderBy: { thoi_gian_cap_nhat: 'desc' }
    });
  },

  findTaskComments(ma_cong_viec: string) {
    return prisma.binhLuanCongViec.findMany({
      where: { ma_cong_viec, deleted_at: null },
      include: {
        nguoi_dung: { select: { ma_nguoi_dung: true, ho_ten: true, vai_tro_he_thong: true } }
      },
      orderBy: { ngay_tao: 'asc' }
    });
  },

  findTaskExists(ma_cong_viec: string) {
    return prisma.congViec.findFirst({
      where: { ma_cong_viec, deleted_at: null },
      select: { ma_cong_viec: true }
    });
  },

  insertTaskComment(data: { ma_binh_luan: string; ma_cong_viec: string; ma_nguoi_dung: string; noi_dung: string }) {
    return prisma.binhLuanCongViec.create({
      data,
      include: {
        nguoi_dung: { select: { ma_nguoi_dung: true, ho_ten: true, vai_tro_he_thong: true } }
      }
    });
  }
};
