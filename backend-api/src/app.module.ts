import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AuthModule } from './auth/auth.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { DevicesModule } from './devices/devices.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { IndicatorsModule } from './indicators/indicators.module.js';
import { MqttModule } from './mqtt/mqtt.module.js';
import { WebsocketModule } from './websocket/websocket.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();
@Module({
  imports: [
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'backend-api',
    }),

    PrismaModule, // این خط اضافه شد

    AuthModule,
    DevicesModule,
    IndicatorsModule,
    MqttModule,
    WebsocketModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}