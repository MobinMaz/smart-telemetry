import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class DevicesService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async findAll() {
    return this.prisma.device.findMany({
      where: {
        deletedAt: null,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: number) {
    const device = await this.prisma.device.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });

    if (!device) {
      throw new NotFoundException('Device not found');
    }

    return device;
  }

  async create(name: string, location: string) {
    return this.prisma.device.create({
      data: {
        name,
        location,
        status: 'offline',
      },
    });
  }

  async update(id: number, name: string, location: string) {
    const [device] = await this.prisma.device.updateManyAndReturn({
      where: { id, deletedAt: null },
      data: { name: name.trim(), location: location.trim() },
    });

    if (!device) {
      throw new NotFoundException('Device not found');
    }

    return device;
  }

  async softDelete(id: number) {
    const device = await this.prisma.device.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });

    if (!device) {
      throw new NotFoundException('Device not found');
    }

    return this.prisma.device.update({
      where: {
        id,
      },
      data: {
        deletedAt: new Date(),
        status: 'offline',
      },
    });
  }
}