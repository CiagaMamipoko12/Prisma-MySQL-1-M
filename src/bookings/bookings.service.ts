import {
  BadRequestException, ConflictException, Injectable, NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  BookingQueryDto, CreateBookingDto, UpdateBookingDto,
} from './schemas/booking.schema.js';

const CLOSING_HOUR = 20;

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({ room, date, page, limit }: BookingQueryDto) {
    const where = { ...(room ? { room } : {}), ...(date ? { date } : {}) };
    return this.prisma.$transaction(async (tx) => {
      const total = await tx.booking.count({ where });
      const data = await tx.booking.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { id: 'asc' },
      });
      return {
        data,
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
      };
    });
  }

  async search(q: string) {
    return this.prisma.booking.findMany({
      where: { bookedBy: { contains: q } },
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    return this.getOrThrow(id);
  }

  async create(data: CreateBookingDto) {
    this.checkEndHour(data.startHour, data.hours);
    try {
      return await this.prisma.booking.create({ data });
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  async update(id: number, data: UpdateBookingDto) {
    const current = await this.getOrThrow(id);
    // ตรวจค่าเดิมรวมกับค่าที่ส่งมา เช่น ส่งแค่ hours ก็ยังตรวจกับ startHour เดิม
    this.checkEndHour(
      data.startHour ?? current.startHour,
      data.hours ?? current.hours,
    );
    try {
      return await this.prisma.booking.update({ where: { id }, data });
    } catch (error) {
      throw this.toHttpError(error, id);
    }
  }

  async remove(id: number): Promise<void> {
    try {
      await this.prisma.booking.delete({ where: { id } });
    } catch (error) {
      throw this.toHttpError(error, id);
    }
  }

  private checkEndHour(startHour: number, hours: number) {
    if (startHour + hours > CLOSING_HOUR) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'ข้อมูลการจองไม่ถูกต้อง',
        errors: [{
          field: 'hours',
          message: `เวลาสิ้นสุดการจองต้องไม่เกิน ${CLOSING_HOUR} นาฬิกา`
            + ` (เริ่ม ${startHour} + ${hours} ชั่วโมง = ${startHour + hours})`,
        }],
      });
    }
  }

  private async getOrThrow(id: number) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException(`ไม่พบรายการจองรหัส ${id}`);
    return booking;
  }

  private toHttpError(error: unknown, id?: number): unknown {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
      return error;
    }
    if (error.code === 'P2025' && id !== undefined) {
      return new NotFoundException(`ไม่พบรายการจองรหัส ${id}`);
    }
    if (error.code === 'P2002') {
      return new ConflictException({
        statusCode: 409,
        message: 'ข้อมูลซ้ำกับรายการที่มีอยู่แล้ว',
        errors: [{ field: 'bookingCode', message: 'bookingCode นี้ถูกใช้ไปแล้ว' }],
      });
    }
    return error;
  }
}
