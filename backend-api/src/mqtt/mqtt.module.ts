import { Module } from '@nestjs/common';
import { MqttService } from './mqtt.service.js';
import { WebsocketModule } from '../websocket/websocket.module.js';

@Module({
  imports: [WebsocketModule],
  providers: [MqttService],
  exports: [MqttService],
})
export class MqttModule {}