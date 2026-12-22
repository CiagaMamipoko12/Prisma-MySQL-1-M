
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
} from '@nestjs/common';

import { EquipmentsService } from './equipments.service.js';

import {
  CreateEquipmentSchema,
  UpdateEquipmentSchema,
  EquipmentQuerySchema,
  type CreateEquipmentDto,
  type UpdateEquipmentDto,
  type EquipmentQueryDto,
} from './schemas/equipment.schema.js';

import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';

@Controller('equipments')
export class EquipmentsController {
  constructor(
    private readonly equipmentsService: EquipmentsService,
  ) { }

  @Post()
  create(
    @Body(new ZodValidationPipe(CreateEquipmentSchema))
    createEquipmentDto: CreateEquipmentDto,
  ) {
    return this.equipmentsService.create(createEquipmentDto);
  }

  @Get()
  findAll(
    @Query(new ZodValidationPipe(EquipmentQuerySchema))
    query: EquipmentQueryDto,
  ) {
    return this.equipmentsService.findAll(
      query.category,
      query.page,
      query.limit,
    );
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.equipmentsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(UpdateEquipmentSchema))
    updateEquipmentDto: UpdateEquipmentDto,
  ) {
    return this.equipmentsService.update(id, updateEquipmentDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.equipmentsService.remove(id);
  }
}
