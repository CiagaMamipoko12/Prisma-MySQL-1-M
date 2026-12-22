import {
  Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query,
} from '@nestjs/common';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { BookingsService } from './bookings.service.js';
import {
  BookingIdSchema, BookingQuerySchema, CreateBookingSchema,
  SearchBookingSchema, UpdateBookingSchema,
  type BookingIdDto, type BookingQueryDto, type CreateBookingDto,
  type SearchBookingDto, type UpdateBookingDto,
} from './schemas/booking.schema.js';

@Controller({ path: 'bookings', version: '1' })
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get()
  findAll(
    @Query(new ZodValidationPipe(BookingQuerySchema)) query: BookingQueryDto,
  ) {
    return this.bookingsService.findAll(query);
  }

  // ต้องอยู่เหนือ :id
  @Get('search')
  async search(
    @Query(new ZodValidationPipe(SearchBookingSchema)) { q }: SearchBookingDto,
  ) {
    return { data: await this.bookingsService.search(q) };
  }

  @Get(':id')
  findOne(@Param(new ZodValidationPipe(BookingIdSchema)) { id }: BookingIdDto) {
    return this.bookingsService.findOne(id);
  }

  @Post()
  create(
    @Body(new ZodValidationPipe(CreateBookingSchema)) dto: CreateBookingDto,
  ) {
    return this.bookingsService.create(dto);
  }

  @Patch(':id')
  update(
    @Param(new ZodValidationPipe(BookingIdSchema)) { id }: BookingIdDto,
    @Body(new ZodValidationPipe(UpdateBookingSchema)) dto: UpdateBookingDto,
  ) {
    return this.bookingsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(
    @Param(new ZodValidationPipe(BookingIdSchema)) { id }: BookingIdDto,
  ): Promise<void> {
    await this.bookingsService.remove(id);
  }
}
