import { Test, TestingModule } from '@nestjs/testing';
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

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});