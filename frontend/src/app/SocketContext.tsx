import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { ApiSuccessResponse, apiClient } from '../lib/apiClient';
import type { NotificationItem } from '../types/qlcv';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface SocketContextValue {
  connected: boolean;
  notifications: NotificationItem[];
  unreadCount: number;
  lastEventTick: number;
  refreshNotifications: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
}

const SocketContext = createContext<SocketContextValue | null>(null);

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const { token, user } = useAuth();
  const { pushToast } = useToast();
  const [connected, setConnected] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [lastEventTick, setLastEventTick] = useState(0);

  const refreshNotifications = useCallback(async () => {
    if (!token) return;
    try {
      const res = await apiClient.get<ApiSuccessResponse<NotificationItem[]>>('/notifications');
      setNotifications(res.data.data);
    } catch {
      // silent
    }
  }, [token]);

  useEffect(() => {
    if (!token || !user) {
      setConnected(false);
      setNotifications([]);
      return;
    }

    void refreshNotifications();

    const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1';
    const socketOrigin = apiBase.replace(/\/api\/v1\/?$/, '');
    const socket: Socket = io(socketOrigin, {
      auth: { token },
      transports: ['websocket', 'polling']
    });

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('notification:new', (notif: NotificationItem) => {
      setNotifications((prev) => [notif, ...prev]);
      setLastEventTick((t) => t + 1);
      pushToast(`${notif.tieu_de}`, 'info');
    });

    socket.on('task:assigned', () => setLastEventTick((t) => t + 1));
    socket.on('task:updated', () => setLastEventTick((t) => t + 1));
    socket.on('task:comment', () => setLastEventTick((t) => t + 1));
    socket.on('dashboard:updated', () => setLastEventTick((t) => t + 1));

    return () => {
      socket.disconnect();
    };
  }, [token, user, refreshNotifications, pushToast]);

  const markRead = async (id: string) => {
    await apiClient.patch(`/notifications/${id}/read`);
    setNotifications((prev) =>
      prev.map((n) => (n.ma_thong_bao === id ? { ...n, da_doc: true } : n))
    );
  };

  const markAllRead = async () => {
    await apiClient.patch('/notifications/read-all');
    setNotifications((prev) => prev.map((n) => ({ ...n, da_doc: true })));
  };

  const unreadCount = notifications.filter((n) => !n.da_doc).length;

  return (
    <SocketContext.Provider
      value={{
        connected,
        notifications,
        unreadCount,
        lastEventTick,
        refreshNotifications,
        markRead,
        markAllRead
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket(): SocketContextValue {
  const ctx = useContext(SocketContext);
  if (!ctx) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return ctx;
}
