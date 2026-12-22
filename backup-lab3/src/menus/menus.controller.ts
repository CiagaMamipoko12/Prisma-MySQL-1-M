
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

import { MenusService } from './menus.service.js';

import {
  CreateMenuSchema,
  UpdateMenuSchema,
  MenuQuerySchema,
  type CreateMenuDto,
  type UpdateMenuDto,
  type MenuQueryDto,
} from './schemas/menu.schema.js';

import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';

@Controller('v1/menus')
export class MenusController {
  constructor(
    private readonly menusService: MenusService,
  ) { }

  @Post()
  create(
    @Body(new ZodValidationPipe(CreateMenuSchema))
    createMenuDto: CreateMenuDto,
  ) {
    return this.menusService.create(createMenuDto);
  }

  @Get()
  findAll(
    @Query(new ZodValidationPipe(MenuQuerySchema))
    query: MenuQueryDto,
  ) {
    return this.menusService.findAll(
      query.category,
      query.maxPrice,
      query.page,
      query.limit,
    );
  }

  @Get('search')
  search(@Query('q') q: string) {
    return this.menusService.search(q || '');
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.menusService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(UpdateMenuSchema))
    updateMenuDto: UpdateMenuDto,
  ) {
    return this.menusService.update(id, updateMenuDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.menusService.remove(id);
  }
}
