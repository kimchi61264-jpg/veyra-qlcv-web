import { LoaiQuanHePhuThuoc } from '@prisma/client';

export function toDateOnly(input: Date | string): Date {
  const d = typeof input === 'string' ? new Date(input) : input;
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

export function formatIsoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/**
 * Tính ngày kết thúc kế hoạch dựa trên ngày bắt đầu + số ngày làm việc (Duration),
 * tự động bỏ qua Thứ 7, Chủ nhật và danh sách ngày nghỉ lễ toàn công ty (BR-06).
 */
export function calculateEndDateWorkingDays(
  startDate: Date,
  durationDays: number,
  companyHolidayIsoSet: Set<string>
): Date {
  const start = toDateOnly(startDate);
  const dur = Math.max(1, Math.round(durationDays));
  if (dur <= 1) return start;

  const cur = new Date(start.getTime());
  let remaining = dur - 1;
  let safety = 0;

  while (remaining > 0 && safety < 1500) {
    cur.setUTCDate(cur.getUTCDate() + 1);
    const dow = cur.getUTCDay();
    const key = formatIsoDate(cur);
    if (dow !== 0 && dow !== 6 && !companyHolidayIsoSet.has(key)) {
      remaining--;
    }
    safety++;
  }
  return cur;
}

/**
 * Đếm số ngày làm việc chuẩn giữa 2 mốc ngày (bao gồm cả 2 đầu mút)
 */
export function countWorkingDaysBetween(
  startDate: Date,
  endDate: Date,
  companyHolidayIsoSet: Set<string>
): number {
  const s = toDateOnly(startDate);
  const e = toDateOnly(endDate);
  if (e < s) return 0;

  let count = 0;
  const cur = new Date(s.getTime());
  let safety = 0;
  while (cur <= e && safety < 1500) {
    const dow = cur.getUTCDay();
    const key = formatIsoDate(cur);
    if (dow !== 0 && dow !== 6 && !companyHolidayIsoSet.has(key)) {
      count++;
    }
    cur.setUTCDate(cur.getUTCDate() + 1);
    safety++;
  }
  return count;
}

/**
 * Xây dựng tập các ngày nghỉ lễ công ty (yyyy-MM-dd) từ danh sách bản ghi lịch
 */
export function buildHolidayIsoSet(
  holidays: Array<{ tu_ngay: Date; den_ngay: Date }>
): Set<string> {
  const set = new Set<string>();
  for (const h of holidays) {
    const cur = toDateOnly(h.tu_ngay);
    const end = toDateOnly(h.den_ngay);
    let guard = 0;
    while (cur <= end && guard < 90) {
      set.add(formatIsoDate(cur));
      cur.setUTCDate(cur.getUTCDate() + 1);
      guard++;
    }
  }
  return set;
}

/**
 * Thuật toán DFS phát hiện phụ thuộc vòng tròn (BR-05):
 * Kiểm tra xem khi thêm cạnh (truoc -> sau), từ `sau` có đi ngược về `truoc` được không.
 */
export function hasDependencyCycle(
  edges: Array<{ ma_cong_viec_truoc: string; ma_cong_viec_sau: string }>,
  newPredId: string,
  newSuccId: string
): boolean {
  if (newPredId === newSuccId) return true;

  const adj = new Map<string, string[]>();
  for (const e of edges) {
    const list = adj.get(e.ma_cong_viec_truoc) ?? [];
    list.push(e.ma_cong_viec_sau);
    adj.set(e.ma_cong_viec_truoc, list);
  }

  const visited = new Set<string>();
  const stack = [newSuccId];

  while (stack.length > 0) {
    const curr = stack.pop()!;
    if (curr === newPredId) return true;
    if (visited.has(curr)) continue;
    visited.add(curr);
    const neighbors = adj.get(curr) ?? [];
    for (const nextNode of neighbors) {
      if (!visited.has(nextNode)) stack.push(nextNode);
    }
  }
  return false;
}

/**
 * Kiểm tra ràng buộc ngày tháng theo kiểu quan hệ phụ thuộc (FS, SS, FF, SF)
 */
export function validateDependencyDates(
  type: LoaiQuanHePhuThuoc,
  predStart: Date,
  predEnd: Date,
  succStart: Date,
  succEnd: Date
): string | null {
  const ps = toDateOnly(predStart);
  const pe = toDateOnly(predEnd);
  const ss = toDateOnly(succStart);
  const se = toDateOnly(succEnd);

  if (type === LoaiQuanHePhuThuoc.FS && ss < pe) {
    return `Vi phạm quan hệ FS: Công việc sau phải bắt đầu từ ngày ${formatIsoDate(pe)} trở đi.`;
  }
  if (type === LoaiQuanHePhuThuoc.SS && ss < ps) {
    return `Vi phạm quan hệ SS: Công việc sau không được bắt đầu trước ngày ${formatIsoDate(ps)}.`;
  }
  if (type === LoaiQuanHePhuThuoc.FF && se < pe) {
    return `Vi phạm quan hệ FF: Công việc sau không được kết thúc trước ngày ${formatIsoDate(pe)}.`;
  }
  if (type === LoaiQuanHePhuThuoc.SF && se < ps) {
    return `Vi phạm quan hệ SF: Công việc sau không được kết thúc trước ngày ${formatIsoDate(ps)}.`;
  }
  return null;
}
