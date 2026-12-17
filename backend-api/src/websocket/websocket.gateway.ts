
import {
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';

import { Server } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: '/telemetry',
})
export class WebsocketGateway {
  @WebSocketServer()
  server: Server;

  sendIndicatorUpdate(data: {
    deviceId: number;
    code: string;
    isOn: boolean;
    updatedAt: Date;
  }) {
    this.server.emit('indicator:update', data);
  }
}
