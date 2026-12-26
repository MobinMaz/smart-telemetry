import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { WebsocketGateway } from './websocket.gateway.js';

@Module({
  imports: [AuthModule],
  providers: [WebsocketGateway],
  exports: [WebsocketGateway],
})
export class WebsocketModule {}