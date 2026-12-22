import {
  BadRequestException, ConflictException, Injectable, NotFoundException,
} from '@nestjs/common';
import { Prisma, type Equipment } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  CreateEquipmentDto, EquipmentQueryDto, UpdateEquipmentDto,
} from './schemas/equipment.schema.js';

@Injectable()
export class EquipmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({ category, page, limit }: EquipmentQueryDto) {
    const where = category ? { category } : {};
    return this.prisma.$transaction(async (tx) => {
      const total = await tx.equipment.count({ where });
      const data = await tx.equipment.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { id: 'asc' },
      });
      return {
        data: data.map((equipment) => this.toResponse(equipment)),
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
      };
    });
  }

  async findOne(id: number) {
    return this.toResponse(await this.getOrThrow(id));
  }

  async create(data: CreateEquipmentDto) {
    try {
      const equipment = await this.prisma.equipment.create({ data });
      return this.toResponse(equipment);
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  async update(id: number, data: UpdateEquipmentDto) {
    const current = await this.getOrThrow(id);

    // กฎเดิมจากใบงานที่ 3: ตรวจค่าเดิมรวมกับค่าที่ส่งมาแก้
    if (data.status !== undefined || data.pricePerDay !== undefined) {
      const status = data.status ?? current.status;
      const price = data.pricePerDay ?? current.pricePerDay.toNumber();
      if (status === 'repair' && price !== 0) {
        throw this.badRequest(
          'ข้อมูลที่ส่งมาไม่ถูกต้อง',
          'pricePerDay',
          'อุปกรณ์ที่กำลังซ่อมต้องมีราคาเช่าเป็น 0',
        );
      }
    }

    try {
      const equipment = await this.prisma.equipment.update({
        where: { id },
        data,
      });
      return this.toResponse(equipment);
    } catch (error) {
      throw this.toHttpError(error, id);
    }
  }

  async remove(id: number): Promise<void> {
    try {
      await this.prisma.equipment.delete({ where: { id } });
    } catch (error) {
      throw this.toHttpError(error, id);
    }
  }

  async borrow(id: number) {
    // ตรวจและลด stock ในคำสั่งเดียว จึงไม่ยืมเกินแม้มีคำขอพร้อมกัน
    const { count } = await this.prisma.equipment.updateMany({
      where: { id, stock: { gt: 0 } },
      data: { stock: { decrement: 1 } },
    });

    // อ่านแถวล่าสุด ถ้าไม่มี id นี้จะตอบ 404
    const equipment = await this.getOrThrow(id);

    if (count === 0) {
      throw this.badRequest(
        'ยืมอุปกรณ์ไม่ได้',
        'stock',
        `${equipment.name} ไม่มีเหลือให้ยืม`,
      );
    }
    return this.toResponse(equipment);
  }

  private async getOrThrow(id: number) {
    const equipment = await this.prisma.equipment.findUnique({ where: { id } });
    if (!equipment) throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    return equipment;
  }

  private toResponse(equipment: Equipment) {
    return { ...equipment, pricePerDay: equipment.pricePerDay.toNumber() };
  }

  private badRequest(message: string, field: string, detail: string) {
    return new BadRequestException({
      statusCode: 400,
      message,
      errors: [{ field, message: detail }],
    });
  }

  private toHttpError(error: unknown, id?: number): unknown {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
      return error;
    }
    if (error.code === 'P2025' && id !== undefined) {
      return new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    }
    if (error.code === 'P2002') {
      return new ConflictException({
        statusCode: 409,
        message: 'ข้อมูลซ้ำกับรายการที่มีอยู่แล้ว',
        errors: [{ field: 'assetCode', message: 'assetCode นี้ถูกใช้ไปแล้ว' }],
      });
    }
    return error;
  }
}
