// ข้อ 6.5 เติมช่องทางติดต่อลงร้านที่มีอยู่แล้ว ไม่สร้างแถวใหม่ และไม่แตะคอลัมน์อื่น
import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../src/generated/prisma/client.js';

const CHANNELS = ['line', 'instagram', 'tiktok', 'youtube'] as const;
type Contacts = Partial<Record<(typeof CHANNELS)[number], string>>;

const url = process.env.DATABASE_URL;
if (!url) throw new Error('ต้องกำหนด DATABASE_URL');

const file = new URL('./restaurants-contacts.json', import.meta.url);
const rows: Record<string, unknown>[] = JSON.parse(await readFile(file, 'utf8'));
console.log('อ่านไฟล์ได้', rows.length, 'ระเบียน');

// ตัดช่องว่างหน้าและหลัง ค่าที่ว่างเปล่าไม่นำไปเขียน
function pickContacts(row: Record<string, unknown>): Contacts {
  // เทียบชื่อฟิลด์แบบไม่สนตัวพิมพ์ เช่น LINE หรือ TikTok
  const lower = new Map(Object.entries(row).map(([k, v]) => [k.toLowerCase(), v]));
  const contacts: Contacts = {};
  for (const channel of CHANNELS) {
    const value = lower.get(channel);
    if (typeof value === 'string' && value.trim() !== '') contacts[channel] = value.trim();
  }
  return contacts;
}

const updates = rows
  .map((row) => ({ tatPlaceId: row.tatPlaceId, contacts: pickContacts(row) }))
  .filter(({ contacts }) => Object.keys(contacts).length > 0);
if (updates.length === 0 || updates.some((u) => typeof u.tatPlaceId !== 'string')) {
  throw new Error(`รูปแบบไฟล์ไม่ตรงกับที่คาด ฟิลด์ที่พบ: ${Object.keys(rows[0] ?? {}).join(', ')}`);
}

const prisma = new PrismaClient({ adapter: new PrismaMariaDb(url) });
try {
  const before = await prisma.restaurant.count();
  let updated = 0;
  for (const { tatPlaceId, contacts } of updates) {
    // updateMany ไม่สร้างแถวใหม่ ถ้าไม่พบร้านจะได้ count เป็น 0
    const { count } = await prisma.restaurant.updateMany({
      where: { tatPlaceId: tatPlaceId as string },
      data: contacts,
    });
    if (count === 0) console.warn('ไม่พบร้าน', tatPlaceId);
    updated += count;
  }

  console.log('เติมข้อมูลแล้ว', updated, 'ร้าน');
  console.table({
    'ร้านก่อนรัน (13032)': before,
    'ร้านหลังรัน (13032)': await prisma.restaurant.count(),
    'มี Instagram (188)': await prisma.restaurant.count({ where: { instagram: { not: null } } }),
    'มีอย่างน้อยหนึ่งช่องทาง (314)': await prisma.restaurant.count({
      where: { OR: CHANNELS.map((channel) => ({ [channel]: { not: null } })) },
    }),
  });
} finally {
  await prisma.$disconnect();
}
