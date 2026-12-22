import {
  Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query,
} from '@nestjs/common';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { MenusService } from './menus.service.js';
import {
  CreateMenuSchema, MenuIdSchema, MenuQuerySchema, SearchMenuSchema,
  UpdateMenuSchema,
  type CreateMenuDto, type MenuIdDto, type MenuQueryDto,
  type SearchMenuDto, type UpdateMenuDto,
} from './schemas/menu.schema.js';

@Controller({ path: 'menus', version: '1' })
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  @Get()
  findAll(@Query(new ZodValidationPipe(MenuQuerySchema)) query: MenuQueryDto) {
    return this.menusService.findAll(query);
  }

  // ต้องอยู่เหนือ :id ไม่อย่างนั้น "search" จะถูกมองเป็น id
  @Get('search')
  async search(
    @Query(new ZodValidationPipe(SearchMenuSchema)) { q }: SearchMenuDto,
  ) {
    return { data: await this.menusService.search(q) };
  }

  @Get(':id')
  findOne(@Param(new ZodValidationPipe(MenuIdSchema)) { id }: MenuIdDto) {
    return this.menusService.findOne(id);
  }

  @Post()
  create(@Body(new ZodValidationPipe(CreateMenuSchema)) dto: CreateMenuDto) {
    return this.menusService.create(dto);
  }

  @Patch(':id')
  update(
    @Param(new ZodValidationPipe(MenuIdSchema)) { id }: MenuIdDto,
    @Body(new ZodValidationPipe(UpdateMenuSchema)) dto: UpdateMenuDto,
  ) {
    return this.menusService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(
    @Param(new ZodValidationPipe(MenuIdSchema)) { id }: MenuIdDto,
  ): Promise<void> {
    await this.menusService.remove(id);
  }
}
