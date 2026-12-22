/*
  Warnings:

  - A unique constraint covering the columns `[bookingCode]` on the table `bookings` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `bookings` ADD COLUMN `bookingCode` VARCHAR(20) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `bookings_bookingCode_key` ON `bookings`(`bookingCode`);
