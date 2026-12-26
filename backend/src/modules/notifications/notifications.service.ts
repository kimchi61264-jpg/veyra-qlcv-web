import { KenhThongBao } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { sendMailAdapter } from '../../adapters/mail.adapter';
import { emitRealtimeEvent } from '../../realtime/socket';
import { genCode } from '../../utils/auditLog';

export interface DispatchNotificationInput {
  maNguoiNhan: string;
  loaiThongBao: string;
  tieuDe: string;
  noiDung: string;
  duongDanDich?: string;
  sendEmail?: boolean;
}

export async function dispatchNotification(input: DispatchNotificationInput) {
  const notif = await prisma.thongBao.create({
    data: {
      ma_thong_bao: genCode('TB'),
      ma_nguoi_nhan: input.maNguoiNhan,
      loai_thong_bao: input.loaiThongBao,
      tieu_de: input.tieuDe,
      noi_dung: input.noiDung,
      duong_dan_dich: input.duongDanDich ?? null,
      kenh_gui: input.sendEmail ? KenhThongBao.EMAIL : KenhThongBao.IN_APP
    }
  });

  emitRealtimeEvent(`user:${input.maNguoiNhan}`, 'notification:new', notif);

  if (input.sendEmail) {
    const user = await prisma.nguoiDung.findUnique({
      where: { ma_nguoi_dung: input.maNguoiNhan },
      select: { email: true, ho_ten: true }
    });
    if (user?.email) {
      await sendMailAdapter({
        to: user.email,
        subject: `[QLCV] ${input.tieuDe}`,
        text: `${input.noiDung}${input.duongDanDich ? `\nXem chi tiết: ${input.duongDanDich}` : ''}`
      });
    }
  }

  return notif;
}

export async function listMyNotifications(maNguoiDung: string) {
  return prisma.thongBao.findMany({
    where: { ma_nguoi_nhan: maNguoiDung },
    orderBy: { ngay_gui: 'desc' },
    take: 50
  });
}

export async function markNotificationRead(maThongBao: string, maNguoiDung: string) {
  return prisma.thongBao.updateMany({
    where: { ma_thong_bao: maThongBao, ma_nguoi_nhan: maNguoiDung },
    data: { da_doc: true }
  });
}

export async function markAllNotificationsRead(maNguoiDung: string) {
  return prisma.thongBao.updateMany({
    where: { ma_nguoi_nhan: maNguoiDung, da_doc: false },
    data: { da_doc: true }
  });
}
