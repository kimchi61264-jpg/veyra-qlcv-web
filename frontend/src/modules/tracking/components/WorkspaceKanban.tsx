import { Calendar } from 'lucide-react';
import { PriorityBadge } from '../../../components/StatusBadge';
import type { TaskItem, TrangThaiCongViec } from '../../../types/qlcv';

const KANBAN_COLS: Array<{
  status: TrangThaiCongViec;
  title: string;
  headerCls: string;
  dotCls: string;
}> = [
  { status: 'MOI_TAO', title: 'Mới tạo', headerCls: 'bg-[#E8F1FE] text-[#1D4ED8]', dotCls: 'bg-[#1D7AFC]' },
  { status: 'DA_GIAO', title: 'Đã giao', headerCls: 'bg-[#E0F2FE] text-[#0369A1]', dotCls: 'bg-[#0284C7]' },
  { status: 'DANG_THUC_HIEN', title: 'Đang thực hiện', headerCls: 'bg-[#DCFCE7] text-[#15803D]', dotCls: 'bg-[#16A34A]' },
  { status: 'CHO_KIEM_DUYET', title: 'Chờ kiểm duyệt', headerCls: 'bg-[#F3E8FF] text-[#7E22CE]', dotCls: 'bg-[#9333EA]' },
  { status: 'HOAN_THANH', title: 'Hoàn thành', headerCls: 'bg-[#D1FAE5] text-[#047857]', dotCls: 'bg-[#059669]' }
];

interface WorkspaceKanbanProps {
  tasks: TaskItem[];
  isManagerOrAdmin: boolean;
  onOpenProgress: (t: TaskItem) => void;
  onOpenComment: (t: TaskItem) => void;
  onOpenReview: (t: TaskItem) => void;
}

export function WorkspaceKanban({
  tasks,
  isManagerOrAdmin,
  onOpenProgress,
  onOpenComment,
  onOpenReview
}: WorkspaceKanbanProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
      {KANBAN_COLS.map((col) => {
        const colTasks = tasks.filter((t) => t.trang_thai === col.status);
        return (
          <div key={col.status} className="bg-white/70 rounded-2xl border border-blue-100/80 overflow-hidden shadow-sm flex flex-col">
            <div className={`px-3.5 py-2.5 flex items-center justify-between ${col.headerCls}`}>
              <div className="flex items-center gap-2 text-xs font-bold">
                <span className={`w-2.5 h-2.5 rounded-full ${col.dotCls}`} />
                <span>{col.title}</span>
              </div>
              <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-white/80">{colTasks.length}</span>
            </div>

            <div className="p-2.5 space-y-2.5 flex-1">
              {colTasks.map((t) => (
                <div key={t.ma_cong_viec} className="bg-white rounded-xl p-3 border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold text-slate-400">{t.ma_cong_viec}</span>
                    <PriorityBadge priority={t.muc_do_uu_tien} />
                  </div>
                  <div className="text-xs font-bold text-[#0F172A] leading-snug">{t.ten_cong_viec}</div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1"><Calendar className="w-3 h-3" /> {t.deadline.slice(0, 10)}</span>
                    <span className="font-bold text-[#1D7AFC]">{t.phan_tram_hoan_thanh}%</span>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1.5 border-t border-slate-100 text-[11px] font-bold">
                    <button type="button" onClick={() => onOpenProgress(t)} className="text-[#1D7AFC] hover:underline">Cập nhật</button>
                    <button type="button" onClick={() => onOpenComment(t)} className="text-slate-600 hover:underline">• Thảo luận</button>
                    {isManagerOrAdmin && t.trang_thai === 'CHO_KIEM_DUYET' && (
                      <button type="button" onClick={() => onOpenReview(t)} className="text-[#16A34A] hover:underline">• Duyệt</button>
                    )}
                  </div>
                </div>
              ))}
              {colTasks.length === 0 && <div className="py-6 text-center text-[11px] text-slate-400">Trống</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
