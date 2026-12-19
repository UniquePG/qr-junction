-- CreateEnum
CREATE TYPE "MenuOrderSource" AS ENUM ('APP', 'WHATSAPP');

-- AlterTable
ALTER TABLE "restaurant_delivery_channels"
  ADD COLUMN "whatsapp_ordering_enabled" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "delivery_whatsapp" TEXT;

-- AlterTable
ALTER TABLE "menu_orders"
  ADD COLUMN "source" "MenuOrderSource" NOT NULL DEFAULT 'APP';

-- CreateIndex
CREATE INDEX "menu_orders_restaurant_id_channel_source_created_at_idx"
  ON "menu_orders"("restaurant_id", "channel", "source", "created_at");
