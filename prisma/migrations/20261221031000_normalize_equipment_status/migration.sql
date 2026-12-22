-- โจทย์ท้าทาย 7.5 ข้อ 1 ขั้นที่ 1 จาก 2
-- ย้ายข้อมูลเดิมของ status ให้อยู่ในชุดค่าใหม่ ('available', 'borrowed', 'repair')
-- ก่อนเปลี่ยนชนิดคอลัมน์เป็น ENUM ใน Migration ถัดไป

-- 1) ตัดช่องว่างหัวท้าย และทำเป็นตัวพิมพ์เล็กทั้งหมด
UPDATE `equipments` SET `status` = LOWER(TRIM(`status`));

-- 2) แปลงคำที่มีความหมายเดียวกันให้เป็นค่ามาตรฐาน
UPDATE `equipments` SET `status` = 'repair'
WHERE `status` IN ('broken', 'fixing', 'maintenance', 'ซ่อม', 'กำลังซ่อม');

UPDATE `equipments` SET `status` = 'borrowed'
WHERE `status` IN ('in use', 'loaned', 'lent', 'ยืม', 'ถูกยืม');

-- 3) ค่าที่เหลือซึ่งไม่อยู่ในชุดค่าใหม่ ให้เป็น available
UPDATE `equipments` SET `status` = 'available'
WHERE `status` NOT IN ('available', 'borrowed', 'repair');
