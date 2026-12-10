/*
  Warnings:

  - You are about to drop the column `priceKobo` on the `Cohort` table. All the data in the column will be lost.
  - Added the required column `price` to the `Cohort` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Cohort" RENAME COLUMN "priceKobo" TO "price";
UPDATE "Cohort" SET "price" = "price" / 100;
