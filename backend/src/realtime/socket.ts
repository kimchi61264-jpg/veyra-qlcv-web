import type { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import type { AuthUserPayload } from '../middlewares/authJwt';

let ioInstance: SocketIOServer | null = null;

function extractToken(socket: Socket): string | null {
  const authToken = socket.handshake.auth?.token;
  if (typeof authToken === 'string' && authToken.trim()) {
    return authToken.replace(/^Bearer\s+/i, '');
  }
  const header = socket.handshake.headers.authorization;
  if (typeof header === 'string' && header.startsWith('Bearer ')) {
    return header.slice(7);
  }
  return null;
}

export function initSocket(httpServer: HttpServer): SocketIOServer {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: env.NODE_ENV === 'development' ? true : env.CLIENT_ORIGIN,
      credentials: true
    }
  });

  io.use(async (socket, next) => {
    const token = extractToken(socket);
    if (!token) {
      return next(new Error('UNAUTHORIZED_SOCKET'));
    }
    try {
      const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as { sub?: string };
      if (!decoded.sub) {
        return next(new Error('INVALID_SOCKET_TOKEN'));
      }
      const user = await prisma.nguoiDung.findFirst({
        where: { ma_nguoi_dung: decoded.sub, deleted_at: null, trang_thai: 'HOAT_DONG' },
        select: {
          ma_nguoi_dung: true,
          email: true,
          ho_ten: true,
          vai_tro_he_thong: true,
          ma_phong_ban: true
        }
      });
      if (!user) {
        return next(new Error('INVALID_SOCKET_USER'));
      }
      socket.data.user = user satisfies AuthUserPayload;
      return next();
    } catch {
      return next(new Error('INVALID_SOCKET_TOKEN'));
    }
  });

  io.on('connection', (socket) => {
    const user = socket.data.user as AuthUserPayload | undefined;
    if (user) {
      void socket.join(`user:${user.ma_nguoi_dung}`);
      if (user.ma_phong_ban) {
        void socket.join(`dept:${user.ma_phong_ban}`);
      }
      void socket.join(`role:${user.vai_tro_he_thong}`);
    }

    socket.on('join:project', (maDuAn: string) => {
      if (typeof maDuAn === 'string' && maDuAn.trim()) {
        void socket.join(`project:${maDuAn.trim()}`);
      }
    });

    socket.on('leave:project', (maDuAn: string) => {
      if (typeof maDuAn === 'string' && maDuAn.trim()) {
        void socket.leave(`project:${maDuAn.trim()}`);
      }
    });
  });

  ioInstance = io;
  return io;
}

export function emitRealtimeEvent(room: string, event: string, payload: unknown): void {
  if (!ioInstance) return;
  ioInstance.to(room).emit(event, payload);
}

export function broadcastRealtimeEvent(event: string, payload: unknown): void {
  if (!ioInstance) return;
  ioInstance.emit(event, payload);
}
