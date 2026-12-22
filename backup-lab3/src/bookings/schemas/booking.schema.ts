
import { z } from 'zod';

// ห้องประชุมที่อนุญาต
export const BookingRoomSchema = z.enum([
    'R301',
    'R302',
    'R401',
    'R402',
]);

// ตรวจสอบวันที่ว่ามีอยู่จริงตามปฏิทิน
const isValidCalendarDate = (value: string) => {
    const [year, month, day] = value.split('-').map(Number);

    const date = new Date(year, month - 1, day);

    return (
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
    );
};

// Schema สำหรับวันที่
export const BookingDateSchema = z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, {
        message: 'วันที่ต้องอยู่ในรูปแบบ YYYY-MM-DD',
    })
    .refine(isValidCalendarDate, {
        message: 'วันที่ไม่มีอยู่จริงตามปฏิทิน',
    });

// Schema ข้อมูลการจอง
const BookingFieldsSchema = z.object({
    room: BookingRoomSchema,

    bookedBy: z.string().trim().min(1).max(80),

    date: BookingDateSchema,

    startHour: z.number().int().min(8).max(18),

    hours: z.number().int().min(1).max(4),
}).strict();

// ตรวจสอบเวลาสิ้นสุดการจอง
export const CreateBookingSchema = BookingFieldsSchema.refine(
    (data) => data.startHour + data.hours <= 20,
    {
        message: 'เวลาสิ้นสุดการจองต้องไม่เกิน 20 นาฬิกา',
        path: ['hours'],
    },
);

// Schema สำหรับแก้ไขข้อมูล
export const UpdateBookingSchema = BookingFieldsSchema.partial()
    .strict()
    .refine(
        (data) => Object.keys(data).length > 0,
        {
            message: 'ต้องระบุข้อมูลอย่างน้อย 1 เขตข้อมูล',
        },
    )
    .refine(
        (data) =>
            data.startHour === undefined ||
            data.hours === undefined ||
            data.startHour + data.hours <= 20,
        {
            message: 'เวลาสิ้นสุดการจองต้องไม่เกิน 20 นาฬิกา',
            path: ['hours'],
        },
    );

// Schema สำหรับ Query String
export const BookingQuerySchema = z.object({
    room: BookingRoomSchema.optional(),

    date: BookingDateSchema.optional(),

    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int().min(1).max(50).default(10),
}).strict();

// Types
export type CreateBookingDto = z.infer<typeof CreateBookingSchema>;

export type UpdateBookingDto = z.infer<typeof UpdateBookingSchema>;

export type BookingQueryDto = z.infer<typeof BookingQuerySchema>;
