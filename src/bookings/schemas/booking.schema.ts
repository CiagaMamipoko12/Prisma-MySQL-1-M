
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

    bookingCode: z.string()
        .trim()
        .min(1, 'bookingCode ต้องไม่เป็นข้อความว่าง')
        .max(20, 'bookingCode ต้องยาวไม่เกิน 20 อักขระ')
        .optional(),

    bookedBy: z.string()
        .trim()
        .min(1, 'ต้องระบุชื่อผู้จอง')
        .max(100, 'ชื่อผู้จองต้องยาวไม่เกิน 100 อักขระ'),

    date: BookingDateSchema,

    startHour: z.number()
        .int('startHour ต้องเป็นจำนวนเต็ม')
        .min(8, 'startHour ต้องอยู่ระหว่าง 8 ถึง 20')
        .max(20, 'startHour ต้องอยู่ระหว่าง 8 ถึง 20'),

    hours: z.number()
        .int('hours ต้องเป็นจำนวนเต็ม')
        .min(1, 'hours ต้องอยู่ระหว่าง 1 ถึง 4')
        .max(4, 'hours ต้องอยู่ระหว่าง 1 ถึง 4'),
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

// Schema สำหรับคำค้น
export const SearchBookingSchema = z.object({
    q: z.string({ error: 'ต้องระบุคำค้น q' })
        .trim()
        .min(1, 'ต้องระบุคำค้น q'),
});

// Schema สำหรับ id ในเส้นทาง
export const BookingIdSchema = z.object({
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
export type SearchBookingDto = z.infer<typeof SearchBookingSchema>;

export type BookingIdDto = z.infer<typeof BookingIdSchema>;

export type CreateBookingDto = z.infer<typeof CreateBookingSchema>;

export type UpdateBookingDto = z.infer<typeof UpdateBookingSchema>;

export type BookingQueryDto = z.infer<typeof BookingQuerySchema>;
