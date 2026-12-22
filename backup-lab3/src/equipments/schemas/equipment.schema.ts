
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
        .min(1)
        .max(120),

    category: EquipmentCategorySchema,

    status: EquipmentStatusSchema,

    pricePerDay: z.number()
        .int()
        .min(0)
        .max(5000),

    year: z.number()
        .int()
        .min(2550)
        .max(2569),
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

// Types
export type CreateEquipmentDto =
    z.infer<typeof CreateEquipmentSchema>;

export type UpdateEquipmentDto =
    z.infer<typeof UpdateEquipmentSchema>;

export type EquipmentQueryDto =
    z.infer<typeof EquipmentQuerySchema>;