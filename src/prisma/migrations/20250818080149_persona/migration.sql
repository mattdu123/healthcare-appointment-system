-- AlterTable
ALTER TABLE "User" ADD COLUMN     "identityVerificationStatus" TEXT NOT NULL DEFAULT 'pending',
ADD COLUMN     "inquiryId" TEXT;
