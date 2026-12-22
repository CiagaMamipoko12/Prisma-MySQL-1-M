
import { Injectable, BadRequestException } from '@nestjs/common';
import {
    CreateBookingSchema,
    type CreateBookingDto,
    type UpdateBookingDto,
} from './schemas/booking.schema.js';
import { bookingsData } from './bookings.data.js';

@Injectable()
export class BookingsService {
    create(createBookingDto: CreateBookingDto) {
        const newBooking = {
            id: Math.max(0, ...bookingsData.map((booking) => booking.id)) + 1,
            ...createBookingDto,
        };

        bookingsData.push(newBooking);
        return newBooking;
    }

    findAll(
        room?: string,
        date?: string,
        page = 1,
        limit = 10,
    ) {
        let result = [...bookingsData];

        if (room) {
            result = result.filter((booking) => booking.room === room);
        }

        if (date) {
            result = result.filter((booking) => booking.date === date);
        }

        const total = result.length;
        const totalPages = Math.ceil(total / limit);
        const startIndex = (page - 1) * limit;

        return {
            data: result.slice(startIndex, startIndex + limit),
            meta: {
                page,
                limit,
                total,
                totalPages,
            },
        };
    }

    findOne(id: number) {
        return bookingsData.find((booking) => booking.id === id);
    }

    update(id: number, updateBookingDto: UpdateBookingDto) {
        const booking = bookingsData.find((item) => item.id === id);

        if (!booking) {
            return null;
        }

        // ตรวจสอบข้อมูลรวมหลังแก้ไข
        const updatedData = {
            room: booking.room,
            bookedBy: booking.bookedBy,
            date: booking.date,
            startHour: booking.startHour,
            hours: booking.hours,
            ...updateBookingDto,
        };

        const result = CreateBookingSchema.safeParse(updatedData);

        if (!result.success) {
            throw new BadRequestException({
                statusCode: 400,
                message: 'ข้อมูลการจองไม่ถูกต้อง',
                errors: result.error.issues.map((issue) => ({
                    field: issue.path.join('.'),
                    message: issue.message,
                })),
            });
        }

        Object.assign(booking, result.data);
        return booking;
    }

    remove(id: number) {
        const index = bookingsData.findIndex((booking) => booking.id === id);

        if (index === -1) {
            return null;
        }

        return bookingsData.splice(index, 1);
    }

    search(q: string) {
        const keyword = q.toLowerCase();

        return bookingsData.filter((booking) =>
            booking.bookedBy.toLowerCase().includes(keyword),
        );
    }
}
