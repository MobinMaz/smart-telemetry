import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateIndicatorDto } from './dto/create-indicator.dto.js';

@Injectable()
export class IndicatorsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(deviceId: number, dto: CreateIndicatorDto) {
    const device = await this.prisma.device.findFirst({
      where: {
        id: deviceId,
        deletedAt: null,
      },
    });

    if (!device) {
      throw new NotFoundException('Device not found');
    }

    try {
      return await this.prisma.indicator.create({
        data: {
          code: dto.code,
          name: dto.name,
          description: dto.description,
          color: dto.color,
          isOn: dto.isOn ?? false,
          deviceId,
        },
      });
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'P2002') {
        throw new ConflictException('Indicator code already exists on this device');
      }
      throw error;
    }
  }

  async findByDevice(deviceId: number) {
    const device = await this.prisma.device.findFirst({
      where: {
        id: deviceId,
        deletedAt: null,
      },
    });

    if (!device) {
      throw new NotFoundException('Device not found');
    }

    return this.prisma.indicator.findMany({
      where: { deviceId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findEvents(deviceId: number, indicatorId: number) {
    const device = await this.prisma.device.findFirst({
      where: {
        id: deviceId,
        deletedAt: null,
      },
    });

    if (!device) {
      throw new NotFoundException('Device not found');
    }

    const indicator = await this.prisma.indicator.findFirst({
      where: {
        id: indicatorId,
        deviceId,
      },
    });

    if (!indicator) {
      throw new NotFoundException('Indicator not found');
    }

    return this.prisma.indicatorEvent.findMany({
      where: {
        indicatorId,
      },
      orderBy: {
        occurredAt: 'desc',
      },
    });
  }
}