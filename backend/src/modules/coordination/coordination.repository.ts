import { TrangThaiDieuPhoi, TrangThaiNhanViec } from '@prisma/client';
import { prisma } from '../../config/prisma';

export const coordinationRepository = {
  findAllIssues() {
    return prisma.vanDeDieuPhoi.findMany({
      where: { deleted_at: null },
      include: {
        cong_viec: { select: { ma_cong_viec: true, ten_cong_viec: true, deadline: true, trang_thai: true } },
        nguoi_lien_quan: { select: { ma_nguoi_dung: true, ho_ten: true } },
        nguoi_dieu_phoi: { select: { ma_nguoi_dung: true, ho_ten: true } }
      },
      orderBy: { thoi_gian_tao: 'desc' }
    });
  },

  findTaskWithActiveAssignments(ma_cong_viec: string) {
    return prisma.congViec.findFirst({
      where: { ma_cong_viec, deleted_at: null },
      include: {
        phan_congs: {
          where: {
            deleted_at: null,
            trang_thai_nhan_viec: {
              notIn: [TrangThaiNhanViec.DA_CHUYEN_GIAO, TrangThaiNhanViec.DA_THU_HOI]
            }
          }
        }
      }
    });
  },

  findIssueById(ma_dieu_phoi: string) {
    return prisma.vanDeDieuPhoi.findFirst({
      where: { ma_dieu_phoi, deleted_at: null }
    });
  },

  closeIssue(ma_dieu_phoi: string, ket_qua_khac_phuc: string) {
    return prisma.vanDeDieuPhoi.update({
      where: { ma_dieu_phoi },
      data: {
        trang_thai: TrangThaiDieuPhoi.DA_XU_LY_XONG,
        ket_qua_khac_phuc,
        thoi_gian_hoan_tat: new Date()
      }
    });
  }
};
