
import {
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';

import { connect, MqttClient } from 'mqtt';

import { PrismaService } from '../prisma/prisma.service.js';
import { WebsocketGateway } from '../websocket/websocket.gateway.js';

// ساختار اطلاعات هر چراغ
interface IndicatorMessage {
  code: string;
  isOn: boolean;
}

// ساختار پیام دریافتی از دستگاه
interface DeviceMessage {
  deviceId: number;
  indicators: IndicatorMessage[];
}

// ساختار اطلاعاتی که برای فرانت‌اند ارسال می‌شود
interface IndicatorUpdate {
  deviceId: number;
  code: string;
  isOn: boolean;
  updatedAt: Date;
}

@Injectable()
export class MqttService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(MqttService.name);

  private client: MqttClient;

  constructor(
    private readonly prisma: PrismaService,
    private readonly websocketGateway: WebsocketGateway,
  ) { }

  // اتصال به MQTT هنگام راه‌اندازی NestJS
  onModuleInit() {
    this.logger.log('Connecting to MQTT Broker...');

    const port = Number(process.env.MQTT_LOCAL_PORT ?? 1883);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error('Invalid MQTT_LOCAL_PORT');
    }
    this.client = connect(`mqtt://localhost:${port}`, {
      clientId: 'nestjs-backend-api',
      reconnectPeriod: 5000,
      clean: true,
    });

    this.client.on('connect', () => {
      this.logger.log('Connected to MQTT Broker');

      this.client.subscribe(
        'telemetry/devices/+/indicators',
        (error) => {
          if (error) {
            this.logger.error(`Subscribe Error: ${error.message}`);
            return;
          }

          this.logger.log('Subscribed to device indicators topic');
        },
      );
    });

    // دریافت پیام‌های MQTT
    this.client.on('message', (topic, payload) => {
      void this.handleMessage(topic, payload.toString());
    });

    this.client.on('error', (error) => {
      this.logger.error(`MQTT Error: ${error.message}`);
    });

    this.client.on('reconnect', () => {
      this.logger.warn('Reconnecting to MQTT Broker...');
    });
  }

  // پردازش پیام دریافتی
  private async handleMessage(topic: string, payload: string) {
    try {
      // استخراج شناسه دستگاه از Topic
      const match = topic.match(
        /^telemetry\/devices\/(\d+)\/indicators$/,
      );

      if (!match) {
        this.logger.warn(`Invalid MQTT topic: ${topic}`);
        return;
      }

      const topicDeviceId = Number(match[1]);

      // تبدیل پیام به JSON
      const data: DeviceMessage = JSON.parse(payload);

      // اعتبارسنجی ساختار پیام
      if (
        data.deviceId !== topicDeviceId ||
        !Array.isArray(data.indicators)
      ) {
        this.logger.warn('Invalid device message structure');
        return;
      }

      for (const item of data.indicators) {
        if (
          typeof item.code !== 'string' ||
          item.code.trim() === '' ||
          typeof item.isOn !== 'boolean'
        ) {
          this.logger.warn('Invalid indicator data');
          return;
        }
      }

      // نگهداری تغییرات برای ارسال به WebSocket
      const updates: IndicatorUpdate[] = [];

      // ذخیره تغییرات در یک تراکنش
      await this.prisma.$transaction(async (tx) => {
        const device = await tx.device.findFirst({
          where: {
            id: topicDeviceId,
            deletedAt: null,
          },
        });
        if (!device) {
          this.logger.warn(`Device ${topicDeviceId} not found`);
          return;
        }

        for (const item of data.indicators) {
          // پیدا کردن چراغ متعلق به دستگاه
          const indicator = await tx.indicator.findUnique({
            where: {
              deviceId_code: {
                deviceId: topicDeviceId,
                code: item.code,
              },
            },
          });

          if (!indicator) {
            this.logger.warn(
              `Indicator ${item.code} not found on device ${topicDeviceId}`,
            );
            continue;
          }

          // اگر وضعیت تغییر نکرده باشد، کاری انجام نمی‌دهیم
          if (indicator.isOn === item.isOn) {
            continue;
          }

          // به‌روزرسانی وضعیت چراغ
          const updatedIndicator = await tx.indicator.update({
            where: { id: indicator.id },
            data: { isOn: item.isOn },
          });

          // ثبت رویداد تغییر وضعیت
          await tx.indicatorEvent.create({
            data: {
              indicatorId: indicator.id,
              isOn: item.isOn,
            },
          });

          // ذخیره اطلاعات برای ارسال پس از Commit تراکنش
          updates.push({
            deviceId: topicDeviceId,
            code: item.code,
            isOn: item.isOn,
            updatedAt: updatedIndicator.updatedAt,
          });

          this.logger.log(
            `Device ${topicDeviceId} | ${item.code}: ${indicator.isOn} -> ${item.isOn}`,
          );
        }
      });

      // ارسال تغییرات پس از موفقیت تراکنش
      for (const update of updates) {
        this.websocketGateway.sendIndicatorUpdate(update);
      }

    } catch (error) {
      this.logger.error(
        `Failed to process MQTT message: ${error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }

  // قطع اتصال هنگام خاموش شدن NestJS
  onModuleDestroy() {
    if (this.client) {
      this.client.end();
      this.logger.log('MQTT connection closed');
    }
  }
}
