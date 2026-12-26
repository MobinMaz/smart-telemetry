import {
  Controller,
  Get,
  Post,
  Put,
  ParseIntPipe,
  Delete,
  Param,
  Body,
} from '@nestjs/common';

import { DevicesService } from './devices.service.js';
import { CreateDeviceDto } from './dto/create-device.dto.js';

@Controller('devices')
export class DevicesController {
  constructor(
    private readonly devicesService: DevicesService,
  ) {}

  @Get()
  findAll() {
    return this.devicesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.devicesService.findOne(Number(id));
  }

  @Post()
  create(@Body() createDeviceDto: CreateDeviceDto) {
    return this.devicesService.create(
      createDeviceDto.name,
      createDeviceDto.location,
    );
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: CreateDeviceDto) {
    return this.devicesService.update(id, dto.name, dto.location);
  }

  @Delete(':id')
  softDelete(@Param('id') id: string) {
    return this.devicesService.softDelete(Number(id));
  }
}