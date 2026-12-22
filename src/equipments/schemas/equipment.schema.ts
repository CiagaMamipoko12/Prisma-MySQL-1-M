
import { z } from 'zod';

// รายการประเภทอุปกรณ์
export const EquipmentCategorySchema = z.enum([
    'camera',
    'laptop',
    'sensor',
    'projector',
]);

// รายการสถานะอุปกรณ์
export const EquipmentStatusSchema = z.enum([
    'available',
    'borrowed',
    'repair',
]);

// Schema ข้อมูลอุปกรณ์
const EquipmentFieldsSchema = z.object({
    name: z.string()
        .trim()
        .min(1, 'ต้องระบุชื่ออุปกรณ์')
        .max(120, 'ชื่ออุปกรณ์ต้องยาวไม่เกิน 120 อักขระ'),

    assetCode: z.string()
        .trim()
        .min(1, 'assetCode ต้องไม่เป็นข้อความว่าง')
        .max(20, 'assetCode ต้องยาวไม่เกิน 20 อักขระ')
        .optional(),

    category: EquipmentCategorySchema,

    status: EquipmentStatusSchema,

    pricePerDay: z.number()
        .multipleOf(0.01, 'ราคาต้องมีทศนิยมไม่เกินสองตำแหน่ง')
        .min(0, 'ราคาต้องไม่ติดลบ')
        .max(5000, 'ราคาต้องไม่เกิน 5000'),

    year: z.number()
        .int()
        .min(2550)
        .max(2569),

    stock: z.number()
        .int('stock ต้องเป็นจำนวนเต็ม')
        .min(0, 'stock ต้องไม่ติดลบ')
        .max(2_147_483_647, 'stock เกินค่าสูงสุดของชนิด INT')
        .optional(),
}).strict();

// Schema สำหรับเพิ่มอุปกรณ์
export const CreateEquipmentSchema =
    EquipmentFieldsSchema.refine(
        (data) =>
            data.status !== 'repair' ||
            data.pricePerDay === 0,
        {
            message: 'อุปกรณ์ที่กำลังซ่อมต้องมีราคาเช่าเป็น 0',
            path: ['pricePerDay'],
        },
    );

// Schema สำหรับแก้ไขอุปกรณ์
export const UpdateEquipmentSchema =
    EquipmentFieldsSchema.partial().strict()
        .refine(
            (data) => Object.keys(data).length > 0,
            {
                message: 'ต้องระบุข้อมูลอย่างน้อย 1 เขตข้อมูล',
            },
        )
        .refine(
            (data) =>
                data.status !== 'repair' ||
                data.pricePerDay === 0,
            {
                message: 'อุปกรณ์ที่กำลังซ่อมต้องมีราคาเช่าเป็น 0',
                path: ['pricePerDay'],
            },
        );

// Schema สำหรับ Query String
export const EquipmentQuerySchema = z.object({
    category: EquipmentCategorySchema.optional(),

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

// Schema สำหรับ id ในเส้นทาง
export const EquipmentIdSchema = z.object({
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
export type EquipmentIdDto =
    z.infer<typeof EquipmentIdSchema>;

export type CreateEquipmentDto =
    z.infer<typeof CreateEquipmentSchema>;

export type UpdateEquipmentDto =
    z.infer<typeof UpdateEquipmentSchema>;

export type EquipmentQueryDto =
    z.infer<typeof EquipmentQuerySchema>;