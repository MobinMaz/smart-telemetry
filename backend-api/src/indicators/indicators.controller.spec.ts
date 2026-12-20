import { Test, TestingModule } from '@nestjs/testing';
import { IndicatorsController } from './indicators.controller.js';
import { IndicatorsService } from './indicators.service.js';

describe('IndicatorsController', () => {
  let controller: IndicatorsController;

  const indicatorsServiceMock = {
    create: vi.fn(),
    findByDevice: vi.fn(),
    findEvents: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [IndicatorsController],
      providers: [
        {
          provide: IndicatorsService,
          useValue: indicatorsServiceMock,
        },
      ],
    }).compile();

    controller = module.get<IndicatorsController>(IndicatorsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});