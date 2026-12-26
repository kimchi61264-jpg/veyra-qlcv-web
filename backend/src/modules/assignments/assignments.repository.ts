import { TrangThaiNhanViec } from '@prisma/client';
import { prisma } from '../../config/prisma';

export const assignmentsRepository = {
  findAllAssignments(ma_nguoi_dung?: string) {
    return prisma.phanCong.findMany({
      where: {
        deleted_at: null,
        ...(ma_nguoi_dung ? { ma_nguoi_dung } : {})
      },
      include: {
        cong_viec: {
          select: {
            ma_cong_viec: true,
            ten_cong_viec: true,
            deadline: true,
            trang_thai: true,
            phan_tram_hoan_thanh: true,
            muc_do_uu_tien: true
          }
        },
        nguoi_dung: { select: { ma_nguoi_dung: true, ho_ten: true, email: true } },
        nguoi_giao: { select: { ma_nguoi_dung: true, ho_ten: true } }
      },
      orderBy: { ngay_giao: 'desc' }
    });
  },

  findAssignmentById(ma_phan_cong: string) {
    return prisma.phanCong.findFirst({
      where: { ma_phan_cong, deleted_at: null },
      include: { cong_viec: true }
    });
  },

  revokeAssignment(ma_phan_cong: string) {
    return prisma.phanCong.update({
      where: { ma_phan_cong },
      data: { trang_thai_nhan_viec: TrangThaiNhanViec.DA_THU_HOI }
    });
  }
};
