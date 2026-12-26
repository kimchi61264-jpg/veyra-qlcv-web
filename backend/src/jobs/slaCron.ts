import { VaiTroHeThong } from '@prisma/client';
import cron from 'node-cron';
import { prisma } from '../config/prisma';
import { scanSlaAndOverdueTasks } from '../modules/coordination/coordination.service';
import { dispatchNotification } from '../modules/notifications/notifications.service';
import { broadcastRealtimeEvent } from '../realtime/socket';

export async function runDailySlaDigest() {
  const result = await scanSlaAndOverdueTasks();
  broadcastRealtimeEvent('dashboard:updated', {
    source: 'SLA_CRON',
    timestamp: new Date().toISOString()
  });

  if (result.overdueFound > 0 || result.newAlertsCreated > 0) {
    const managers = await prisma.nguoiDung.findMany({
      where: {
        deleted_at: null,
        trang_thai: 'HOAT_DONG',
        vai_tro_he_thong: {
          in: [VaiTroHeThong.ADMIN, VaiTroHeThong.GIAM_DOC, VaiTroHeThong.TRUONG_PHONG]
        }
      },
      select: { ma_nguoi_dung: true }
    });

    for (const mgr of managers) {
      await dispatchNotification({
        maNguoiNhan: mgr.ma_nguoi_dung,
        loaiThongBao: 'CANH_BAO_SLA',
        tieuDe: 'Cảnh báo trễ hạn & vấn đề phát sinh',
        noiDung: `Hệ thống phát hiện ${result.overdueFound} việc trễ hạn mới và ${result.newAlertsCreated} cảnh báo cần điều phối.`,
        duongDanDich: '/coordination',
        sendEmail: true
      });
    }
  }

  return result;
}

export function startSlaCronJob(): void {
  cron.schedule(
    '0 8 * * *',
    () => {
      void runDailySlaDigest().catch((err) => {
        console.error('❌ Lỗi Cron SLA hàng ngày:', err);
      });
    },
    { timezone: 'Asia/Ho_Chi_Minh' }
  );
  console.info('⏰ Đã kích hoạt Cron Job quét SLA lúc 08:00 hàng ngày (Asia/Ho_Chi_Minh)');
}
