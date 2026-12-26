import http from 'http';
import { createApp } from './app';
import { env } from './config/env';
import { startSlaCronJob } from './jobs/slaCron';
import { initSocket } from './realtime/socket';

const app = createApp();
const server = http.createServer(app);

initSocket(server);
if (env.NODE_ENV !== 'test') {
  startSlaCronJob();
}

server.listen(env.PORT, () => {
  console.log(`🚀 QLCV Backend + Socket.IO đang chạy tại http://localhost:${env.PORT} (${env.NODE_ENV})`);
});
