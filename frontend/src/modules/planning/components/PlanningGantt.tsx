import type { TaskItem } from '../../../types/qlcv';

interface PlanningGanttProps {
  tasks: TaskItem[];
  ganttScale: 'week' | 'month' | 'quarter';
  zoomFactor: number;
  todayIso: string;
  onSelectTask: (t: TaskItem) => void;
}

export function PlanningGantt({
  tasks,
  ganttScale,
  zoomFactor,
  todayIso,
  onSelectTask
}: PlanningGanttProps) {
  const ganttBaseTime = tasks.length
    ? Math.min(...tasks.map((t) => new Date(t.ngay_bat_dau_kh).getTime()))
    : Date.now();
  const ganttMaxTime = tasks.length
    ? Math.max(...tasks.map((t) => new Date(t.deadline).getTime()))
    : ganttBaseTime + 21 * 86400000;
  const minSpanDays = ganttScale === 'week' ? 14 : ganttScale === 'month' ? 30 : 90;
  const ganttSpan = Math.max(minSpanDays * 86400000, ganttMaxTime - ganttBaseTime);
  const todayLeftPct = ((new Date(todayIso).getTime() - ganttBaseTime) / ganttSpan) * 100;

  return (
    <div className="bg-white/95 rounded-2xl border border-blue-100/80 shadow-[0_6px_24px_-6px_rgba(15,49,138,0.08)] overflow-x-auto">
      <div style={{ minWidth: `${Math.round(840 * zoomFactor)}px` }}>
        <div className="grid grid-cols-12 bg-[#F8FAFC] border-b border-slate-200 text-xs font-bold text-slate-600">
          <div className="col-span-4 px-4 py-3 border-r border-slate-200">Công việc WBS</div>
          <div className="col-span-8 grid grid-cols-4 text-center py-3">
            <span>Giai đoạn 1</span>
            <span>Giai đoạn 2</span>
            <span>Giai đoạn 3</span>
            <span>Giai đoạn 4</span>
          </div>
        </div>

        <div className="relative divide-y divide-slate-100">
          {todayLeftPct >= 0 && todayLeftPct <= 100 && (
            <div
              className="pointer-events-none absolute top-0 bottom-0 z-10 border-l-2 border-dashed border-red-500"
              style={{ left: `calc(33.333% + ${todayLeftPct * 0.6666}%)` }}
            >
              <span className="absolute top-1 -translate-x-1/2 px-2 py-0.5 rounded bg-red-600 text-white text-[9px] font-bold whitespace-nowrap shadow-sm">
                Hôm nay ({todayIso.slice(5)})
              </span>
            </div>
          )}

          {tasks.map((t) => {
            const start = new Date(t.ngay_bat_dau_kh).getTime();
            const end = Math.max(start + 86400000, new Date(t.deadline).getTime());
            const leftPct = Math.max(0, Math.min(92, ((start - ganttBaseTime) / ganttSpan) * 100));
            const widthPct = Math.max(6, Math.min(100 - leftPct, ((end - start) / ganttSpan) * 100));
            const isOverdue =
              t.trang_thai !== 'HOAN_THANH' &&
              t.trang_thai !== 'DA_HUY' &&
              t.deadline.slice(0, 10) < todayIso;
            const barColor =
              t.trang_thai === 'HOAN_THANH'
                ? 'bg-[#16A34A]'
                : t.trang_thai === 'YEU_CAU_LAM_LAI' || isOverdue
                  ? 'bg-[#EF4444]'
                  : 'bg-[#1D7AFC]';

            return (
              <div
                key={t.ma_cong_viec}
                onClick={() => onSelectTask(t)}
                className="grid grid-cols-12 items-center hover:bg-blue-50/30 cursor-pointer transition-colors"
              >
                <div className="col-span-4 px-4 py-3 border-r border-slate-100">
                  <div
                    className={`text-xs font-semibold text-[#0F172A] truncate ${
                      t.ma_cong_viec_cha ? 'pl-4 border-l-2 border-blue-300' : ''
                    }`}
                  >
                    {t.ten_cong_viec}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {t.ngay_bat_dau_kh.slice(0, 10)} → {t.deadline.slice(0, 10)}
                  </div>
                </div>
                <div className="col-span-8 px-3 py-3 relative h-11">
                  <div
                    className={`absolute top-2.5 bottom-2.5 rounded-full ${barColor} text-white text-[10px] font-bold flex items-center px-3 shadow-sm truncate`}
                    style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                  >
                    {t.phan_tram_hoan_thanh}%
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
