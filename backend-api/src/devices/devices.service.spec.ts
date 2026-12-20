import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { DevicesService } from './devices.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('DevicesService', () => {
  let service: DevicesService;

  const prismaMock = {
    device: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DevicesService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<DevicesService>(DevicesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a device with offline status', async () => {
      const deviceData = {
        id: 1,
        name: 'Main Electrical Panel',
        location: 'Factory Building A',
        status: 'offline',
      };

      prismaMock.device.create.mockResolvedValue(deviceData);

      const result = await service.create(
        'Main Electrical Panel',
        'Factory Building A',
      );

      expect(prismaMock.device.create).toHaveBeenCalledWith({
        data: {
          name: 'Main Electrical Panel',
          location: 'Factory Building A',
          status: 'offline',
        },
      });

      expect(result).toEqual(deviceData);
    });
  });

  describe('findAll', () => {
    it('should return only active devices', async () => {
      const devices = [
        {
          id: 1,
          name: 'Main Panel',
          location: 'Building A',
          status: 'offline',
        },
      ];

      prismaMock.device.findMany.mockResolvedValue(devices);

      const result = await service.findAll();

      expect(prismaMock.device.findMany).toHaveBeenCalledWith({
        where: {
          deletedAt: null,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      expect(result).toEqual(devices);
    });
  });

  describe('findOne', () => {
    it('should throw NotFoundException when device does not exist', async () => {
      prismaMock.device.findFirst.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('softDelete', () => {
    it('should throw NotFoundException when device is already deleted', async () => {
      prismaMock.device.findFirst.mockResolvedValue(null);

      await expect(service.softDelete(999)).rejects.toThrow(
        NotFoundException,
      );

      expect(prismaMock.device.update).not.toHaveBeenCalled();
    });
  });
});