// โจทย์ท้าทาย 7.5 ข้อ 2: นับจำนวนแถวของทุกตาราง
// ใช้คู่กับ npx prisma db seed เพื่อยืนยันว่าสั่ง seed ซ้ำแล้วจำนวนแถวไม่เพิ่ม
import 'dotenv/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../src/generated/prisma/client.js';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('ต้องกำหนด DATABASE_URL');
const prisma = new PrismaClient({ adapter: new PrismaMariaDb(url) });

try {
  const [books, equipments, menus, bookings] = await Promise.all([
    prisma.book.count(),
    prisma.equipment.count(),
    prisma.menu.count(),
    prisma.booking.count(),
  ]);
  console.table({ books, equipments, menus, bookings });
} finally {
  await prisma.$disconnect();
}
