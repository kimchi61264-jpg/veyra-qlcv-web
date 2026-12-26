import React, { useCallback, useEffect, useState } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';
import { useAuth } from '../app/AuthContext';
import { useSocket } from '../app/SocketContext';
import { useToast } from '../app/ToastContext';
import { ApiSuccessResponse, apiClient, extractApiErrorMessage } from '../lib/apiClient';
import type { CommentItem, TaskItem } from '../types/qlcv';
import { PriorityBadge, TaskStatusBadge } from './StatusBadge';

export function TaskCommentsModal({
  task,
  onClose
}: {
  task: TaskItem;
  onClose: () => void;
}) {
  const { user } = useAuth();
  const { lastEventTick } = useSocket();
  const { pushToast } = useToast();
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [noiDung, setNoiDung] = useState('');
  const [sending, setSending] = useState(false);

  const loadComments = useCallback(async () => {
    try {
      const res = await apiClient.get<ApiSuccessResponse<CommentItem[]>>(
        `/tracking/comments/${task.ma_cong_viec}`
      );
      setComments(res.data.data);
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    }
  }, [task.ma_cong_viec, pushToast]);

  useEffect(() => {
    void loadComments();
  }, [loadComments, lastEventTick]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noiDung.trim()) return;
    setSending(true);
    try {
      await apiClient.post('/tracking/comments', {
        ma_cong_viec: task.ma_cong_viec,
        noi_dung: noiDung.trim()
      });
      setNoiDung('');
      void loadComments();
    } catch (err) {
      pushToast(extractApiErrorMessage(err), 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 flex flex-col max-h-[85vh] overflow-hidden">
        <div className="px-5 py-4 bg-gradient-to-r from-blue-900 to-blue-800 text-white flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs text-blue-200">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{task.ma_cong_viec} • Thảo luận trực tiếp</span>
            </div>
            <h3 className="font-bold text-sm sm:text-base mt-0.5">{task.ten_cong_viec}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/15 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-2 text-xs">
          <TaskStatusBadge status={task.trang_thai} />
          <PriorityBadge priority={task.muc_do_uu_tien} />
          <span className="text-slate-500">
            Hạn chót: <strong>{task.deadline.slice(0, 10)}</strong> • Tiến độ:{' '}
            <strong className="text-blue-800">{task.phan_tram_hoan_thanh}%</strong>
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-slate-50/50">
          {comments.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              Chưa có trao đổi nào. Hãy nhắn tin trực tiếp tại đây thay cho Zalo!
            </div>
          ) : (
            comments.map((c) => {
              const isMe = c.ma_nguoi_dung === user?.ma_nguoi_dung;
              return (
                <div
                  key={c.ma_binh_luan}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <div className="text-[11px] text-slate-500 mb-1 px-1">
                    <span className="font-semibold text-slate-700">{c.nguoi_dung.ho_ten}</span> •{' '}
                    {c.ngay_tao.slice(11, 16)} {c.ngay_tao.slice(0, 10)}
                  </div>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                      isMe
                        ? 'bg-blue-800 text-white rounded-br-sm'
                        : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                    }`}
                  >
                    {c.noi_dung}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <form
          onSubmit={(e) => void handleSend(e)}
          className="p-3 bg-white border-t border-slate-200 flex gap-2"
        >
          <input
            value={noiDung}
            onChange={(e) => setNoiDung(e.target.value)}
            placeholder="Nhập nội dung trao đổi, hỏi đáp hoặc hướng dẫn..."
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-700 focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending || !noiDung.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-800 hover:bg-blue-900 text-white text-sm font-semibold disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>Gửi</span>
          </button>
        </form>
      </div>
    </div>
  );
}
