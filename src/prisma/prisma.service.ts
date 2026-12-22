import 'dotenv/config';
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../generated/prisma/client.js';
 
@Injectable()
export class PrismaService extends PrismaClient
  implements OnModuleInit, OnModuleDestroy {
  constructor() {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('ต้องกำหนด DATABASE_URL');
    super({
      adapter: new PrismaMariaDb(url),
      // ข้อ 1.2 พิมพ์คำสั่ง SQL ที่ส่งไปจริงออกหน้าจอ
      log: [{ emit: 'stdout', level: 'query' }],
    });
  }
 
  async onModuleInit() {
    await this.$connect();
  }
 
  async onModuleDestroy() {
    await this.$disconnect();
  }
}
