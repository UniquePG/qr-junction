-- CreateEnum
CREATE TYPE "DefaultSuite" AS ENUM ('PLATFORM', 'RESTAURANT', 'REVIEWS');

-- AlterTable
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "default_suite" "DefaultSuite";
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "suite_chosen_at" TIMESTAMP(3);
