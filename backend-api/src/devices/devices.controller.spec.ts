import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { CreateDeviceDto } from './dto/create-device.dto.js';
import { DevicesController } from './devices.controller.js';
import { DevicesService } from './devices.service.js';

describe('DevicesController', () => {
  let controller: DevicesController;

  const devicesServiceMock = {
    findAll: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [DevicesController],
      providers: [
        {
          provide: DevicesService,
          useValue: devicesServiceMock,
        },
      ],
    }).compile();

    controller = module.get<DevicesController>(DevicesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a device with provided data', async () => {
      const dto = {
        name: 'Main Electrical Panel',
        location: 'Factory Building A',
      };

      const expectedDevice = {
        id: 1,
        ...dto,
        status: 'offline',
      };

      devicesServiceMock.create.mockResolvedValue(expectedDevice);

      const result = await controller.create(dto);

      expect(devicesServiceMock.create).toHaveBeenCalledWith(
        dto.name,
        dto.location,
      );

      expect(result).toEqual(expectedDevice);
    });
  });

  it('passes only the device ID, name and location to update', async () => {
    await controller.update(3, { name: 'Panel', location: 'A' });
    expect(devicesServiceMock.update).toHaveBeenCalledWith(3, 'Panel', 'A');
  });

  it.each([
    { name: '  ', location: 'A' },
    { name: 'Panel', location: '  ' },
    { name: 'Panel', location: 'A', status: 'online' },
    { name: 'Panel', location: 'A', id: 4 },
    { name: 'x'.repeat(101), location: 'A' },
  ])('rejects invalid metadata %o', async (input) => {
    const pipe = new ValidationPipe({
      whitelist: true, forbidNonWhitelisted: true, transform: true,
    });
    await expect(pipe.transform(input, {
      type: 'body', metatype: CreateDeviceDto,
    })).rejects.toThrow(BadRequestException);
  });

  describe('findAll', () => {
    it('should return all active devices', async () => {
      const devices = [{ id: 1, name: 'Main Panel' }];

      devicesServiceMock.findAll.mockResolvedValue(devices);

      await expect(controller.findAll()).resolves.toEqual(devices);
    });
  });

  describe('findOne', () => {
    it('should find a device by id', async () => {
      const device = { id: 1, name: 'Main Panel' };

      devicesServiceMock.findOne.mockResolvedValue(device);

      const result = await controller.findOne('1');

      expect(devicesServiceMock.findOne).toHaveBeenCalledWith(1);
      expect(result).toEqual(device);
    });
  });

  describe('softDelete', () => {
    it('should delete a device by id', async () => {
      devicesServiceMock.softDelete.mockResolvedValue({ id: 1 });

      const result = await controller.softDelete('1');

      expect(devicesServiceMock.softDelete).toHaveBeenCalledWith(1);
      expect(result).toEqual({ id: 1 });
    });
  });
});