
import { z } from 'zod';

// ประเภทหมวดหมู่อาหาร
export const MenuCategorySchema = z.enum([
    'rice',
    'noodle',
    'drink',
    'dessert',
]);

// Schema สำหรับข้อมูลอาหาร
const MenuFieldsSchema = z.object({
    name: z.string()
        .trim()
        .min(1)
        .max(120),

    shop: z.string()
        .trim()
        .min(1)
        .max(60),

    category: MenuCategorySchema,

    price: z.number()
        .int()
        .min(10)
        .max(500),

    spicyLevel: z.number()
        .int()
        .min(0)
        .max(5),
}).strict();

// ตรวจสอบข้อมูลเพิ่มรายการอาหาร
export const CreateMenuSchema = MenuFieldsSchema.refine(
    (data) =>
        !['drink', 'dessert'].includes(data.category) ||
        data.spicyLevel === 0,
    {
        message: 'เครื่องดื่มและของหวานต้องมี spicyLevel เท่ากับ 0',
        path: ['spicyLevel'],
    },
);

// ตรวจสอบข้อมูลแก้ไขรายการอาหาร
export const UpdateMenuSchema = MenuFieldsSchema.partial()
    .strict()
    .refine(
        (data) => Object.keys(data).length > 0,
        {
            message: 'ต้องระบุข้อมูลอย่างน้อย 1 เขตข้อมูล',
        },
    )
    .refine(
        (data) =>
            !['drink', 'dessert'].includes(data.category ?? '') ||
            data.spicyLevel === 0,
        {
            message: 'เครื่องดื่มและของหวานต้องมี spicyLevel เท่ากับ 0',
            path: ['spicyLevel'],
        },
    );

// ตรวจสอบ Query String
export const MenuQuerySchema = z.object({
    category: MenuCategorySchema.optional(),

    maxPrice: z.coerce.number()
        .int()
        .min(0)
        .optional(),

    page: z.coerce.number()
        .int()
        .min(1)
        .default(1),

    limit: z.coerce.number()
        .int()
        .min(1)
        .max(50)
        .default(10),
}).strict();

// Types
export type CreateMenuDto = z.infer<typeof CreateMenuSchema>;

export type UpdateMenuDto = z.infer<typeof UpdateMenuSchema>;

export type MenuQueryDto = z.infer<typeof MenuQuerySchema>;
