import 'dotenv/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { books } from '../src/books/books.data.js';
import { equipmentsData } from '../src/equipments/equipments.data.js';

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
  ]);
  console.log('หนังสือ', books.length, 'รายการ');
  console.log('อุปกรณ์', equipmentsData.length, 'รายการ');
} finally {
  await prisma.$disconnect();
}
