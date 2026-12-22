import {
  Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query,
} from '@nestjs/common';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { EquipmentsService } from './equipments.service.js';
import {
  CreateEquipmentSchema, EquipmentIdSchema, EquipmentQuerySchema,
  UpdateEquipmentSchema,
  type CreateEquipmentDto, type EquipmentIdDto, type EquipmentQueryDto,
  type UpdateEquipmentDto,
} from './schemas/equipment.schema.js';

@Controller({ path: 'equipments', version: '1' })
export class EquipmentsController {
  constructor(private readonly equipmentsService: EquipmentsService) {}

  @Get()
  findAll(
    @Query(new ZodValidationPipe(EquipmentQuerySchema)) query: EquipmentQueryDto,
  ) {
    return this.equipmentsService.findAll(query);
  }

  @Get(':id')
  findOne(
    @Param(new ZodValidationPipe(EquipmentIdSchema)) { id }: EquipmentIdDto,
  ) {
    return this.equipmentsService.findOne(id);
  }

  @Post()
  create(
    @Body(new ZodValidationPipe(CreateEquipmentSchema)) dto: CreateEquipmentDto,
  ) {
    return this.equipmentsService.create(dto);
  }

  @Post(':id/borrow')
  @HttpCode(200)
  borrow(
    @Param(new ZodValidationPipe(EquipmentIdSchema)) { id }: EquipmentIdDto,
  ) {
    return this.equipmentsService.borrow(id);
  }

  @Patch(':id')
  update(
    @Param(new ZodValidationPipe(EquipmentIdSchema)) { id }: EquipmentIdDto,
    @Body(new ZodValidationPipe(UpdateEquipmentSchema)) dto: UpdateEquipmentDto,
  ) {
    return this.equipmentsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(
    @Param(new ZodValidationPipe(EquipmentIdSchema)) { id }: EquipmentIdDto,
  ): Promise<void> {
    await this.equipmentsService.remove(id);
  }
}
