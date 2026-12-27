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
      updateManyAndReturn: vi.fn(),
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

  describe('update', () => {
    it('updates metadata only on a non-deleted device', async () => {
      const row = { id: 3, name: 'Panel', location: 'A', status: 'online' };
      prismaMock.device.updateManyAndReturn.mockResolvedValueOnce([row]);
      await expect(service.update(3, ' Panel ', 'A')).resolves.toEqual(row);
      expect(prismaMock.device.updateManyAndReturn).toHaveBeenCalledWith({
        where: { id: 3, deletedAt: null },
        data: { name: 'Panel', location: 'A' },
      });
    });

    it('rejects deleted or missing devices', async () => {
      prismaMock.device.updateManyAndReturn.mockResolvedValueOnce([]);
      await expect(service.update(3, 'Panel', 'A')).rejects.toThrow(NotFoundException);
    });
  });

  describe('softDelete', () => {
    it('marks an active device deleted and offline without removing its record', async () => {
      const activeDevice = {
        id: 3,
        name: 'Test panel',
        location: 'Test site',
        status: 'online',
      };
      const deletedDevice = {
        ...activeDevice,
        status: 'offline',
        deletedAt: new Date('2026-12-26T12:00:00.000Z'),
      };
      prismaMock.device.findFirst.mockResolvedValue(activeDevice);
      prismaMock.device.update.mockResolvedValue(deletedDevice);

      await expect(service.softDelete(activeDevice.id)).resolves.toEqual(deletedDevice);

      expect(prismaMock.device.findFirst).toHaveBeenCalledWith({
        where: { id: activeDevice.id, deletedAt: null },
      });
      expect(prismaMock.device.update).toHaveBeenCalledWith({
        where: { id: activeDevice.id },
        data: { deletedAt: expect.any(Date), status: 'offline' },
      });
    });

    it('should throw NotFoundException when device is already deleted', async () => {
      prismaMock.device.findFirst.mockResolvedValue(null);

      await expect(service.softDelete(999)).rejects.toThrow(
        NotFoundException,
      );

      expect(prismaMock.device.update).not.toHaveBeenCalled();
    });
  });
});
