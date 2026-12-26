import crypto from 'crypto';
import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';

export function genCode(prefix: string): string {
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${Date.now().toString().slice(-4)}${rand}`;
}

export async function writeAuditLog(params: {
  ma_nguoi_dung?: string;
  vai_tro?: string;
  hanh_dong: string;
  bang_tac_dong: string;
  ma_ban_ghi: string;
  du_lieu_cu?: Prisma.InputJsonValue;
  du_lieu_moi?: Prisma.InputJsonValue;
  ip?: string;
}): Promise<void> {
  await prisma.nhatKyHeThong.create({
    data: {
      ma_log: genCode('LOG'),
      ma_nguoi_dung: params.ma_nguoi_dung ?? null,
      vai_tro: params.vai_tro ?? null,
      hanh_dong: params.hanh_dong,
      bang_tac_dong: params.bang_tac_dong,
      ma_ban_ghi: params.ma_ban_ghi,
      du_lieu_cu: params.du_lieu_cu ?? Prisma.JsonNull,
      du_lieu_moi: params.du_lieu_moi ?? Prisma.JsonNull,
      ip: params.ip ?? null
    }
  });
}