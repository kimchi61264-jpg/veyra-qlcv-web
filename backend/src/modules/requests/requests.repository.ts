import { Prisma, TrangThaiYeuCau, VaiTroHeThong } from '@prisma/client';
import { prisma } from '../../config/prisma';

export async function findRequestsByScope(user: {
  ma_nguoi_dung: string;
  vai_tro_he_thong: VaiTroHeThong;
}, filters?: { trang_thai?: TrangThaiYeuCau; search?: string }) {
  const where: Prisma.YeuCauCongViecWhereInput = {
    deleted_at: null,
    ...(user.vai_tro_he_thong === VaiTroHeThong.NGUOI_YEU_CAU
      ? { ma_nguoi_yeu_cau: user.ma_nguoi_dung }
      : {}),
    ...(filters?.trang_thai ? { trang_thai: filters.trang_thai } : {}),
    ...(filters?.search
      ? {
          OR: [
            { ma_yeu_cau: { contains: filters.search } },
            { tieu_de: { contains: filters.search } }
          ]
        }
      : {})
  };

  return prisma.yeuCauCongViec.findMany({
    where,
    include: {
      nguoi_yeu_cau: { select: { ma_nguoi_dung: true, ho_ten: true, email: true } },
      nguoi_tham_dinh: { select: { ma_nguoi_dung: true, ho_ten: true } },
      loai_cong_viec: { select: { ma_loai: true, ten_loai: true, dinh_muc_gio_chuan: true } },
      cong_viecs: {
        where: { deleted_at: null },
        select: { ma_cong_viec: true, trang_thai: true, phan_tram_hoan_thanh: true }
      }
    },
    orderBy: { ngay_tao: 'desc' }
  });
}

export async function findRequestById(ma_yeu_cau: string) {
  return prisma.yeuCauCongViec.findFirst({
    where: { ma_yeu_cau, deleted_at: null },
    include: {
      loai_cong_viec: true,
      nguoi_yeu_cau: { select: { ma_nguoi_dung: true, ho_ten: true, email: true } }
    }
  });
}
