import { Controller, Get, Param, Query } from '@nestjs/common';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { RestaurantsService } from './restaurants.service.js';
import {
  QueryRestaurantSchema, RestaurantIdParamSchema,
  type QueryRestaurantDto, type RestaurantIdParamDto,
} from './restaurant.schema.js';
import {
  QueryMichelinSchema, SearchRestaurantSchema,
  type QueryMichelinDto, type SearchRestaurantDto,
} from './restaurant-extra.schema.js';
 
@Controller({ path: 'restaurants', version: '1' })
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}
 
  @Get()
  findAll(
    @Query(new ZodValidationPipe(QueryRestaurantSchema)) query: QueryRestaurantDto,
  ) {
    return this.restaurantsService.findAll(query);
  }
 
  // ข้อ 3.2 และ 6.4 ต้องอยู่เหนือ :id
  @Get('search-raw')
  async searchRaw(
    @Query(new ZodValidationPipe(SearchRestaurantSchema)) { q }: SearchRestaurantDto,
  ) {
    return { data: await this.restaurantsService.searchRaw(q) };
  }

  @Get('search-orm')
  async searchOrm(
    @Query(new ZodValidationPipe(SearchRestaurantSchema)) { q }: SearchRestaurantDto,
  ) {
    return { data: await this.restaurantsService.searchOrm(q) };
  }

  @Get('michelin')
  findMichelin(
    @Query(new ZodValidationPipe(QueryMichelinSchema)) query: QueryMichelinDto,
  ) {
    return this.restaurantsService.findMichelin(query);
  }

  @Get(':id')
  findOne(
    @Param(new ZodValidationPipe(RestaurantIdParamSchema)) { id }: RestaurantIdParamDto,
  ) {
    return this.restaurantsService.findOne(id);
  }
}
