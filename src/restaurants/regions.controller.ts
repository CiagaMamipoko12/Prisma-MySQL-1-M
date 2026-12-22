import { Controller, Get, Param, Query } from '@nestjs/common';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { RestaurantsService } from './restaurants.service.js';
import {
  QueryRegionRestaurantSchema, RegionNameParamSchema,
  type QueryRegionRestaurantDto, type RegionNameParamDto,
} from './restaurant-extra.schema.js';

// ข้อ 6.2
@Controller({ path: 'regions', version: '1' })
export class RegionsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Get(':name/restaurants')
  findRestaurants(
    @Param(new ZodValidationPipe(RegionNameParamSchema)) { name }: RegionNameParamDto,
    @Query(new ZodValidationPipe(QueryRegionRestaurantSchema)) query: QueryRegionRestaurantDto,
  ) {
    return this.restaurantsService.findByRegion(name, query);
  }
}
