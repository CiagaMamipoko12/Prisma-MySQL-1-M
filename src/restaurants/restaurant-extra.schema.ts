import { z } from 'zod';
import { QueryRestaurantSchema } from './restaurant.schema.js';

// กฎของข้อ 3.2 และตอนที่ 6 แยกจาก restaurant.schema.ts ของข้อ 4.1

// ข้อ 3.2 เส้นทางทดลอง
export const SearchRestaurantSchema = z.object({
  q: z.string({ error: 'ต้องระบุคำค้น q' }).trim().min(1, 'ต้องระบุคำค้น q'),
});

// ข้อ 6.2 ร้านในภาคที่ระบุ คัดกรองด้วยประเภทอาหารเพิ่มได้
export const RegionNameParamSchema = z.object({
  name: z.string().trim().min(1, 'name ต้องไม่เป็นข้อความว่าง'),
});
export const QueryRegionRestaurantSchema = QueryRestaurantSchema.pick({
  page: true, limit: true, foodType: true,
});

// ข้อ 6.4 ใช้เฉพาะการแบ่งหน้า
export const QueryMichelinSchema = QueryRestaurantSchema.pick({
  page: true, limit: true,
});

export type SearchRestaurantDto = z.infer<typeof SearchRestaurantSchema>;
export type RegionNameParamDto = z.infer<typeof RegionNameParamSchema>;
export type QueryRegionRestaurantDto = z.infer<typeof QueryRegionRestaurantSchema>;
export type QueryMichelinDto = z.infer<typeof QueryMichelinSchema>;
