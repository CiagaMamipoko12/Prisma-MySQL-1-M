import {
  BadRequestException, ConflictException, Injectable, NotFoundException,
} from '@nestjs/common';
import { Prisma, type Menu } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  CreateMenuDto, MenuQueryDto, UpdateMenuDto,
} from './schemas/menu.schema.js';

@Injectable()
export class MenusService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({ category, maxPrice, page, limit }: MenuQueryDto) {
    const where: Prisma.MenuWhereInput = {
      ...(category ? { category } : {}),
      ...(maxPrice !== undefined ? { price: { lte: maxPrice } } : {}),
    };
    return this.prisma.$transaction(async (tx) => {
      const total = await tx.menu.count({ where });
      const data = await tx.menu.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { id: 'asc' },
      });
      return {
        data: data.map((menu) => this.toResponse(menu)),
        meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
      };
    });
  }

  async search(q: string) {
    const rows = await this.prisma.menu.findMany({
      where: { OR: [{ name: { contains: q } }, { shop: { contains: q } }] },
      orderBy: { id: 'asc' },
    });
    return rows.map((menu) => this.toResponse(menu));
  }

  async findOne(id: number) {
    return this.toResponse(await this.getOrThrow(id));
  }

  async create(data: CreateMenuDto) {
    try {
      const menu = await this.prisma.menu.create({ data });
      return this.toResponse(menu);
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  async update(id: number, data: UpdateMenuDto) {
    // ไม่มีรายการนี้ → 404 ก่อนตรวจอย่างอื่น
    const current = await this.getOrThrow(id);

    // กฎเดิม: เครื่องดื่มและของหวานต้องไม่เผ็ด ตรวจค่าเดิมรวมกับค่าใหม่
    const category = data.category ?? current.category;
    const spicyLevel = data.spicyLevel ?? current.spicyLevel;
    if (['drink', 'dessert'].includes(category) && spicyLevel !== 0) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
        errors: [{
          field: 'spicyLevel',
          message: 'เครื่องดื่มและของหวานต้องมี spicyLevel เท่ากับ 0',
        }],
      });
    }

    try {
      const menu = await this.prisma.menu.update({ where: { id }, data });
      return this.toResponse(menu);
    } catch (error) {
      throw this.toHttpError(error, id);
    }
  }

  async remove(id: number): Promise<void> {
    try {
      await this.prisma.menu.delete({ where: { id } });
    } catch (error) {
      throw this.toHttpError(error, id);
    }
  }

  private async getOrThrow(id: number) {
    const menu = await this.prisma.menu.findUnique({ where: { id } });
    if (!menu) throw new NotFoundException(`ไม่พบรายการอาหารรหัส ${id}`);
    return menu;
  }

  private toResponse(menu: Menu) {
    return { ...menu, price: menu.price.toNumber() };
  }

  private toHttpError(error: unknown, id?: number): unknown {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
      return error;
    }
    if (error.code === 'P2025' && id !== undefined) {
      return new NotFoundException(`ไม่พบรายการอาหารรหัส ${id}`);
    }
    if (error.code === 'P2002') {
      return new ConflictException({
        statusCode: 409,
        message: 'ข้อมูลซ้ำกับรายการที่มีอยู่แล้ว',
        errors: [{ field: 'sku', message: 'sku นี้ถูกใช้ไปแล้ว' }],
      });
    }
    return error;
  }
}
