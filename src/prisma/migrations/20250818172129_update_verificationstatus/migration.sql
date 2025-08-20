/*
  Warnings:

  - The `identityVerificationStatus` column on the `User` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `idDocumentUrl` on the `Worker` table. All the data in the column will be lost.
  - You are about to drop the column `idRejectionReason` on the `Worker` table. All the data in the column will be lost.
  - You are about to drop the column `idVerificationStatus` on the `Worker` table. All the data in the column will be lost.
  - You are about to drop the column `idVerifiedAt` on the `Worker` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "User" DROP COLUMN "identityVerificationStatus",
ADD COLUMN     "identityVerificationStatus" TEXT NOT NULL DEFAULT 'pending';

-- AlterTable
ALTER TABLE "Worker" DROP COLUMN "idDocumentUrl",
DROP COLUMN "idRejectionReason",
DROP COLUMN "idVerificationStatus",
DROP COLUMN "idVerifiedAt";

-- DropEnum
DROP TYPE "VerificationStatus";
