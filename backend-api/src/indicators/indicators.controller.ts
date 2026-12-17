
import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';

import { IndicatorsService } from './indicators.service.js';
import { CreateIndicatorDto } from './dto/create-indicator.dto.js';

@Controller('devices/:deviceId/indicators')
export class IndicatorsController {
  constructor(
    private readonly indicatorsService: IndicatorsService,
  ) {}

  // ثبت چراغ جدید برای یک تابلو
  @Post()
  create(
    @Param('deviceId', ParseIntPipe) deviceId: number,
    @Body() dto: CreateIndicatorDto,
  ) {
    return this.indicatorsService.create(deviceId, dto);
  }

  // دریافت تمام چراغ‌های یک تابلو
  @Get()
  findByDevice(
    @Param('deviceId', ParseIntPipe) deviceId: number,
  ) {
    return this.indicatorsService.findByDevice(deviceId);
  }

  @Get(':indicatorId/events')
findEvents(
  @Param('deviceId', ParseIntPipe) deviceId: number,
  @Param('indicatorId', ParseIntPipe) indicatorId: number,
) {
  return this.indicatorsService.findEvents(
    deviceId,
    indicatorId,
  );
}
}
