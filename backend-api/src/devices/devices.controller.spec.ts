import { Test, TestingModule } from '@nestjs/testing';
import { DevicesController } from './devices.controller.js';
import { DevicesService } from './devices.service.js';

describe('DevicesController', () => {
  let controller: DevicesController;

  const devicesServiceMock = {
    findAll: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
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