import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { IndicatorsService } from './indicators.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('IndicatorsService', () => {
  let service: IndicatorsService;

  const prismaMock = {
    device: {
      findFirst: vi.fn(),
    },
    indicator: {
      create: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
    },
    indicatorEvent: {
      findMany: vi.fn(),
    },
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        IndicatorsService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<IndicatorsService>(IndicatorsService);
  });

  const input = { name: 'Alarm', code: 'L1', color: 'red' };

  it('creates an unlit indicator for the selected device', async () => {
    prismaMock.device.findFirst.mockResolvedValueOnce({ id: 3 });
    await service.create(3, input);
    expect(prismaMock.indicator.create).toHaveBeenCalledWith({
      data: { ...input, deviceId: 3, isOn: false },
    });
  });

  it('rejects duplicate codes', async () => {
    prismaMock.device.findFirst.mockResolvedValueOnce({ id: 3 });
    prismaMock.indicator.create.mockRejectedValueOnce(
      Object.assign(new Error(), { code: 'P2002' }),
    );
    await expect(service.create(3, input)).rejects.toThrow(ConflictException);
  });

  it('rejects unavailable devices', async () => {
    prismaMock.device.findFirst.mockResolvedValueOnce(null);
    await expect(service.create(3, input)).rejects.toThrow(NotFoundException);
    expect(prismaMock.indicator.create).not.toHaveBeenCalled();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});