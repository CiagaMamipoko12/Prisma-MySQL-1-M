import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { QueryRestaurantDto } from './restaurant.schema.js';
import type {
  QueryMichelinDto, QueryRegionRestaurantDto,
} from './restaurant-extra.schema.js';

@Injectable()
export class RestaurantsService {
  constructor(private readonly prisma: PrismaService) { }

  async findAll(query: QueryRestaurantDto) {
    // ข้อ 4.2 ประกอบเงื่อนไขครบทั้ง province, foodType, q และ michelinOnly
    return this.listRestaurants(this.buildWhere(query), query.page, query.limit);
  }

  // ข้อ 6.2 ร้าน -> อำเภอ -> จังหวัด -> ภาค
  async findByRegion(name: string, { page, limit, foodType }: QueryRegionRestaurantDto) {
    const region = await this.prisma.region.findUnique({ where: { name } });
    if (!region) throw new NotFoundException(`ไม่พบภาค ${name}`);

    return this.listRestaurants({
      district: { province: { region: { name } } },
      ...(foodType ? { foodTypes: { some: { foodType: { name: foodType } } } } : {}),
    }, page, limit);
  }

  // ข้อ 6.3 ขอเฉพาะจำนวนร้านของแต่ละอำเภอ (_count) แล้วรวมเป็นรายจังหวัด
  // จึงไม่ต้องดึงแถวร้านมาทั้งหมด
  async summarizeProvinces() {
    const provinces = await this.prisma.province.findMany({
      select: {
        id: true,
        name: true,
        districts: { select: { _count: { select: { restaurants: true } } } },
      },
    });
    const data = provinces
      .map(({ id, name, districts }) => ({
        id,
        name,
        restaurantCount: districts.reduce((sum, d) => sum + d._count.restaurants, 0),
      }))
      .sort((a, b) => b.restaurantCount - a.restaurantCount || a.id - b.id);
    return { data };
  }

  // ข้อ 6.4 เฉพาะร้านที่เคยได้รางวัล พร้อมปีและระดับรางวัล
  async findMichelin({ page, limit }: QueryMichelinDto) {
    const where = { michelinAwards: { some: {} } } satisfies Prisma.RestaurantWhereInput;
    const total = await this.prisma.restaurant.count({ where });
    const totalPages = Math.ceil(total / limit);
    const data = page > totalPages ? [] : await this.prisma.restaurant.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { id: 'asc' },
      select: {
        id: true,
        nameTh: true,
        nameEn: true,
        district: { select: { name: true, province: { select: { name: true } } } },
        michelinAwards: { select: { year: true, level: true }, orderBy: { year: 'asc' } },
      },
    });
    return {
      data: data.map((r) => ({
        id: r.id,
        nameTh: r.nameTh,
        nameEn: r.nameEn,
        district: r.district.name,
        province: r.district.province.name,
        michelinAwards: r.michelinAwards,
      })),
      meta: { page, limit, total, totalPages },
    };
  }

  // ใช้ร่วมกันระหว่าง findAll และ findByRegion
  private async listRestaurants(
    where: Prisma.RestaurantWhereInput, page: number, limit: number,
  ) {
    const total = await this.prisma.restaurant.count({ where });
    const totalPages = Math.ceil(total / limit);
    const data = page > totalPages ? [] : await this.prisma.restaurant.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { id: 'asc' },
      select: {
        id: true,
        nameTh: true,
        nameEn: true,
        district: { select: { name: true, province: { select: { name: true } } } },
        foodTypes: { select: { foodType: { select: { name: true } } } },
        _count: { select: { michelinAwards: true } },
      },
    });

    return {
      data: data.map((r) => ({
        id: r.id,
        nameTh: r.nameTh,
        nameEn: r.nameEn,
        district: r.district.name,
        province: r.district.province.name,
        foodTypes: r.foodTypes.map((f) => f.foodType.name),
        michelinCount: r._count.michelinAwards,
      })),
      meta: { page, limit, total, totalPages },
    };
  }


  async findOne(id: number) {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id },
      include: {
        district: {
          select: {
            name: true,
            province: { select: { name: true, region: { select: { name: true } } } },
          },
        },
      },
    });
    if (!restaurant) throw new NotFoundException(`ไม่พบร้านอาหารรหัส ${id}`);

    // แบนอ็อบเจกต์ซ้อนสามชั้นให้เหลือชื่อ
    const { district, ...rest } = restaurant;
    return {
      ...rest,
      latitude: rest.latitude?.toNumber() ?? null,
      longitude: rest.longitude?.toNumber() ?? null,
      district: district.name,
      province: district.province.name,
      region: district.province.region.name,
    };
  }

  // ข้อ 3.2 แบบที่หนึ่ง เขียนคำสั่งเอง (แยกตัวพิมพ์ใหญ่พิมพ์เล็ก)
  async searchRaw(keyword: string) {
    return this.prisma.$queryRaw<{ id: number; nameTh: string }[]>`
      SELECT id, nameTh
      FROM restaurants
      WHERE LOCATE(CAST(${keyword} AS BINARY), CAST(nameTh AS BINARY)) > 0
      ORDER BY id ASC
      LIMIT 20
    `;
  }

  // ข้อ 3.2 แบบที่สอง เขียนผ่าน ORM (ไม่แยกตัวพิมพ์ตาม collation ของคอลัมน์)
  async searchOrm(keyword: string) {
    return this.prisma.restaurant.findMany({
      where: { nameTh: { contains: keyword } },
      select: { id: true, nameTh: true },
      orderBy: { id: 'asc' },
      take: 20,
    });
  }

  private buildWhere(
    { province, foodType, q, michelinOnly, hasInstagram }: QueryRestaurantDto,
  ) {
    return {
      ...(province ? { district: { province: { name: province } } } : {}),
      ...(foodType ? { foodTypes: { some: { foodType: { name: foodType } } } } : {}),
      ...(q ? { nameTh: { startsWith: q } } : {}),
      ...(michelinOnly ? { michelinAwards: { some: {} } } : {}),
      ...(hasInstagram ? { instagram: { not: null } } : {}),
    };
  }


  // ข้อ 1.6 แปลงข้อผิดพลาดของ Prisma เป็นรูปแบบของรายวิชา
  toHttpError(error: unknown, id?: number): unknown {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
      return error;
    }
    if (error.code === 'P2025' && id !== undefined) {
      return new NotFoundException(`ไม่พบข้อมูลรหัส ${id}`);
    }
    if (error.code === 'P2003') {
      return new ConflictException({
        statusCode: 409,
        message: 'ลบไม่ได้เพราะมีข้อมูลอื่นอ้างถึงอยู่',
        errors: [{ field: 'id', message: 'ยังมีข้อมูลในตารางอื่นอ้างถึงแถวนี้' }],
      });
    }
    return error;
  }
}
