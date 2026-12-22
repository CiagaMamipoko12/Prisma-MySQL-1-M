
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
        .min(1, 'ต้องระบุชื่ออาหาร')
        .max(120, 'ชื่ออาหารต้องยาวไม่เกิน 120 อักขระ'),

    sku: z.string()
        .trim()
        .min(1, 'sku ต้องไม่เป็นข้อความว่าง')
        .max(20, 'sku ต้องยาวไม่เกิน 20 อักขระ')
        .optional(),

    shop: z.string()
        .trim()
        .min(1)
        .max(60),

    category: MenuCategorySchema,

    price: z.number()
        .multipleOf(0.01, 'ราคาต้องมีทศนิยมไม่เกินสองตำแหน่ง')
        .min(0, 'ราคาต้องไม่ติดลบ')
        .max(500, 'ราคาต้องไม่เกิน 500'),

    spicyLevel: z.number()
        .int('spicyLevel ต้องเป็นจำนวนเต็ม')
        .min(0, 'spicyLevel ต้องอยู่ระหว่าง 0 ถึง 5')
        .max(5, 'spicyLevel ต้องอยู่ระหว่าง 0 ถึง 5'),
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

// ตรวจสอบคำค้น
export const SearchMenuSchema = z.object({
    q: z.string({ error: 'ต้องระบุคำค้น q' })
        .trim()
        .min(1, 'ต้องระบุคำค้น q'),
});

// ตรวจสอบ id ในเส้นทาง
export const MenuIdSchema = z.object({
    id: z.string()
        .regex(/^-?\d+$/, 'id ต้องเป็นจำนวนเต็ม')
        .transform(Number)
        .pipe(
            z.number().int()
                .min(-2_147_483_648, 'id อยู่นอกช่วงของชนิด INT')
                .max(2_147_483_647, 'id อยู่นอกช่วงของชนิด INT'),
        ),
});

// Types
export type SearchMenuDto = z.infer<typeof SearchMenuSchema>;

export type MenuIdDto = z.infer<typeof MenuIdSchema>;

export type CreateMenuDto = z.infer<typeof CreateMenuSchema>;

export type UpdateMenuDto = z.infer<typeof UpdateMenuSchema>;

export type MenuQueryDto = z.infer<typeof MenuQuerySchema>;
