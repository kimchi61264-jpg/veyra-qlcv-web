import { Prisma, VaiTroHeThong } from '@prisma/client';
import { dispatchNotification } from '../modules/notifications/notifications.service';
import { broadcastRealtimeEvent, emitRealtimeEvent } from '../realtime/socket';
import { writeAuditLog } from '../utils/auditLog';

export interface AuditEventPayload {
  ma_nguoi_dung?: string;
  vai_tro?: VaiTroHeThong | string;
  hanh_dong: string;
  bang_tac_dong: string;
  ma_ban_ghi: string;
  du_lieu_cu?: Prisma.InputJsonValue;
  du_lieu_moi?: Prisma.InputJsonValue;
}

export const domainEvents = {
  async recordAudit(payload: AuditEventPayload): Promise<void> {
    await writeAuditLog(payload);
  },

  async notifyTaskAssigned(params: {
    maNguoiNhan: string;
    tenCongViec: string;
    vaiTroTrongTask: string;
    gioPhanBo: number;
    maCongViec: string;
    maDuAn: string | null;
  }): Promise<void> {
    await dispatchNotification({
      maNguoiNhan: params.maNguoiNhan,
      loaiThongBao: 'GIAO_VIEC_MOI',
      tieuDe: `Bạn được giao việc: ${params.tenCongViec}`,
      noiDung: `Vai trò: ${params.vaiTroTrongTask} (${params.gioPhanBo}h). Vui lòng vào Không gian thực thi để xác nhận.`,
      duongDanDich: '/workspace',
      sendEmail: true
    });
    if (params.maDuAn) {
      emitRealtimeEvent(`project:${params.maDuAn}`, 'task:assigned', {
        ma_cong_viec: params.maCongViec,
        ma_nguoi_dung: params.maNguoiNhan
      });
    }
    broadcastRealtimeEvent('dashboard:updated', { ma_cong_viec: params.maCongViec });
  },

  emitTaskUpdated(maCongViec: string, trangThai: string): void {
    broadcastRealtimeEvent('task:updated', {
      ma_cong_viec: maCongViec,
      trang_thai: trangThai
    });
    broadcastRealtimeEvent('dashboard:updated', { ma_cong_viec: maCongViec });
  },

  emitTaskComment(comment: unknown): void {
    broadcastRealtimeEvent('task:comment', comment);
  },

  emitDashboardUpdated(meta: Record<string, unknown>): void {
    broadcastRealtimeEvent('dashboard:updated', meta);
  }
};
