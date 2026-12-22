import { Controller, Get } from '@nestjs/common';
import { RestaurantsService } from './restaurants.service.js';

// ข้อ 6.3
@Controller({ path: 'provinces', version: '1' })
export class ProvincesController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Get('summary')
  summary() {
    return this.restaurantsService.summarizeProvinces();
  }
}
