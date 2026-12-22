
import {
    Injectable,
    BadRequestException,
} from '@nestjs/common';

import { menusData } from './menus.data.js';

import {
    CreateMenuSchema,
    type CreateMenuDto,
    type UpdateMenuDto,
    type MenuQueryDto,
} from './schemas/menu.schema.js';

@Injectable()
export class MenusService {

    create(createMenuDto: CreateMenuDto) {
        const newMenu = {
            id: Math.max(0, ...menusData.map((menu) => menu.id)) + 1,
            ...createMenuDto,
        };

        menusData.push(newMenu);

        return newMenu;
    }

    findAll(
        category?: MenuQueryDto['category'],
        maxPrice?: number,
        page = 1,
        limit = 10,
    ) {
        let result = [...menusData];

        // กรองตาม category
        if (category) {
            result = result.filter(
                (menu) => menu.category === category,
            );
        }

        // กรองตามราคาสูงสุด
        if (maxPrice !== undefined) {
            result = result.filter(
                (menu) => menu.price <= maxPrice,
            );
        }

        // คำนวณ Pagination
        const total = result.length;

        const data = result.slice(
            (page - 1) * limit,
            page * limit,
        );

        return {
            data,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    findOne(id: number) {
        return menusData.find(
            (menu) => menu.id === id,
        );
    }

    update(
        id: number,
        updateMenuDto: UpdateMenuDto,
    ) {
        const menu = menusData.find(
            (item) => item.id === id,
        );

        if (!menu) {
            return null;
        }

        // ตรวจสอบข้อมูลรวมหลังแก้ไข
        const currentData = {
            name: menu.name,
            shop: menu.shop,
            category: menu.category,
            price: menu.price,
            spicyLevel: menu.spicyLevel,
        };

        const result = CreateMenuSchema.safeParse({
            ...currentData,
            ...updateMenuDto,
        });

        if (!result.success) {
            const errors = result.error.issues.map((issue) => ({
                field: issue.path.length > 0
                    ? issue.path.join('.')
                    : 'body',
                message: issue.message,
            }));

            throw new BadRequestException({
                statusCode: 400,
                message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
                errors,
            });
        }

        Object.assign(menu, updateMenuDto);

        return menu;
    }

    remove(id: number) {
        const index = menusData.findIndex(
            (menu) => menu.id === id,
        );

        if (index === -1) {
            return null;
        }

        return menusData.splice(index, 1);
    }

    search(q: string) {
        const keyword = q.toLowerCase();

        return menusData.filter(
            (menu) =>
                menu.name.toLowerCase().includes(keyword) ||
                menu.shop.toLowerCase().includes(keyword),
        );
    }
}
