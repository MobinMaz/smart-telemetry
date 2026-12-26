
import {
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';

import type { Namespace } from 'socket.io';
import { AuthService, origin } from '../auth/auth.service.js';

@WebSocketGateway({
  cors: {
    origin,
    credentials: true,
  },
  namespace: '/telemetry',
})
export class WebsocketGateway {
  @WebSocketServer()
  server: Namespace;

  constructor(private readonly auth: AuthService) {}

  afterInit(namespace: Namespace) {
    namespace.use((socket, next) => {
      const headers = socket.handshake.headers;
      if (headers.origin !== origin) return next(new Error('Unauthorized'));
      void this.auth.verify(headers.cookie).then((session) => {
        if (socket.conn.readyState !== 'open') return;
        const disconnect = (changed = false) => {
          if (changed) socket.emit('account:changed');
          socket.disconnect(true);
        };
        const timeout = setTimeout(disconnect, session.expiresAt - Date.now());
        session.disconnect.add(disconnect);
        socket.once('disconnect', () => {
          clearTimeout(timeout);
          session.disconnect.delete(disconnect);
        });
        next();
      }, () => next(new Error('Unauthorized')));
    });
  }

  sendIndicatorUpdate(data: {
    deviceId: number;
    code: string;
    isOn: boolean;
    updatedAt: Date;
  }) {
    this.server.emit('indicator:update', data);
  }
}
