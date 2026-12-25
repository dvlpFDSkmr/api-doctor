/*
  Warnings:

  - You are about to drop the column `vitals` on the `Check` table. All the data in the column will be lost.
  - You are about to drop the column `domain` on the `Monitor` table. All the data in the column will be lost.
  - You are about to drop the column `expectedStatus` on the `Monitor` table. All the data in the column will be lost.
  - You are about to drop the column `slowMs` on the `Monitor` table. All the data in the column will be lost.
  - Added the required column `https` to the `Check` table without a default value. This is not possible if the table is not empty.
  - Added the required column `redirected` to the `Check` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sizeKb` to the `Check` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "Monitor_domain_idx";

-- AlterTable
ALTER TABLE "Check" DROP COLUMN "vitals",
ADD COLUMN     "caching" TEXT,
ADD COLUMN     "compression" TEXT,
ADD COLUMN     "https" BOOLEAN NOT NULL,
ADD COLUMN     "missingHeaders" TEXT[],
ADD COLUMN     "redirected" BOOLEAN NOT NULL,
ADD COLUMN     "sizeKb" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "Monitor" DROP COLUMN "domain",
DROP COLUMN "expectedStatus",
DROP COLUMN "slowMs";
