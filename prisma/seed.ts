import 'dotenv/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { books } from '../src/books/books.data.js';
import { equipmentsData } from '../src/equipments/equipments.data.js';
import { menusData } from '../src/menus/menus.data.js';
import { bookingsData } from '../src/bookings/bookings.data.js';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('ต้องกำหนด DATABASE_URL');
const prisma = new PrismaClient({ adapter: new PrismaMariaDb(url) });

try {
  await prisma.$transaction([
    ...books.map((book) =>
      prisma.book.upsert({
        where: { id: book.id },
        create: book,
        update: {},
      }),
    ),
    ...equipmentsData.map((equipment) =>
      prisma.equipment.upsert({
        where: { id: equipment.id },
        create: equipment,
        update: {},
      }),
    ),
    ...menusData.map((menu) =>
      prisma.menu.upsert({
        where: { id: menu.id },
        create: menu,
        update: {},
      }),
    ),
    ...bookingsData.map((booking) =>
      prisma.booking.upsert({
        where: { id: booking.id },
        create: booking,
        update: {},
      }),
    ),
  ]);
  console.log('หนังสือ', books.length, 'รายการ');
  console.log('อุปกรณ์', equipmentsData.length, 'รายการ');
  console.log('รายการอาหาร', menusData.length, 'รายการ');
  console.log('รายการจอง', bookingsData.length, 'รายการ');
} finally {
  await prisma.$disconnect();
}
