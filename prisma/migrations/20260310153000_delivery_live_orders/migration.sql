-- CreateEnum
CREATE TYPE "MenuOrderChannel" AS ENUM ('DINE_IN', 'DELIVERY');

-- CreateEnum
CREATE TYPE "DeliveryScheduleMode" AS ENUM ('MANUAL', 'HOURS');

-- AlterEnum
ALTER TYPE "MenuOrderStatus" ADD VALUE IF NOT EXISTS 'OUT_FOR_DELIVERY';
ALTER TYPE "MenuOrderStatus" ADD VALUE IF NOT EXISTS 'DELIVERED';

-- AlterEnum
ALTER TYPE "QRType" ADD VALUE IF NOT EXISTS 'RESTAURANT_DELIVERY';

-- AlterTable restaurants
ALTER TABLE "restaurants" ADD COLUMN IF NOT EXISTS "delivery_enabled" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable menu_orders
ALTER TABLE "menu_orders" ADD COLUMN IF NOT EXISTS "channel" "MenuOrderChannel" NOT NULL DEFAULT 'DINE_IN';
ALTER TABLE "menu_orders" ADD COLUMN IF NOT EXISTS "address_line1" TEXT;
ALTER TABLE "menu_orders" ADD COLUMN IF NOT EXISTS "address_line2" TEXT;
ALTER TABLE "menu_orders" ADD COLUMN IF NOT EXISTS "city" TEXT;
ALTER TABLE "menu_orders" ADD COLUMN IF NOT EXISTS "country" TEXT;
ALTER TABLE "menu_orders" ADD COLUMN IF NOT EXISTS "delivery_fee" DECIMAL(10,2);
ALTER TABLE "menu_orders" ADD COLUMN IF NOT EXISTS "delivery_name" TEXT;
ALTER TABLE "menu_orders" ADD COLUMN IF NOT EXISTS "delivery_notes" TEXT;
ALTER TABLE "menu_orders" ADD COLUMN IF NOT EXISTS "delivery_phone" TEXT;
ALTER TABLE "menu_orders" ADD COLUMN IF NOT EXISTS "district" TEXT;
ALTER TABLE "menu_orders" ADD COLUMN IF NOT EXISTS "postal_code" TEXT;
ALTER TABLE "menu_orders" ADD COLUMN IF NOT EXISTS "state" TEXT;

-- CreateTable
CREATE TABLE IF NOT EXISTS "restaurant_delivery_channels" (
    "id" SERIAL NOT NULL,
    "restaurant_id" INTEGER NOT NULL,
    "menu_id" INTEGER,
    "qr_code_id" INTEGER,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "accepting_orders" BOOLEAN NOT NULL DEFAULT true,
    "schedule_mode" "DeliveryScheduleMode" NOT NULL DEFAULT 'MANUAL',
    "schedule_hours" JSONB,
    "theme" TEXT NOT NULL DEFAULT 'modern',
    "theme_config" JSONB,
    "min_order_amount" DECIMAL(10,2),
    "delivery_fee" DECIMAL(10,2),
    "free_delivery_above" DECIMAL(10,2),
    "service_pincodes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "max_radius_km" DECIMAL(6,2),
    "delivery_minutes" INTEGER NOT NULL DEFAULT 30,
    "share_slug" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "restaurant_delivery_channels_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "restaurant_delivery_channels_restaurant_id_key" ON "restaurant_delivery_channels"("restaurant_id");
CREATE UNIQUE INDEX IF NOT EXISTS "restaurant_delivery_channels_qr_code_id_key" ON "restaurant_delivery_channels"("qr_code_id");
CREATE UNIQUE INDEX IF NOT EXISTS "restaurant_delivery_channels_share_slug_key" ON "restaurant_delivery_channels"("share_slug");
CREATE INDEX IF NOT EXISTS "restaurant_delivery_channels_menu_id_idx" ON "restaurant_delivery_channels"("menu_id");
CREATE INDEX IF NOT EXISTS "menu_orders_restaurant_id_channel_status_created_at_idx" ON "menu_orders"("restaurant_id", "channel", "status", "created_at");

DO $$ BEGIN
 ALTER TABLE "restaurant_delivery_channels" ADD CONSTRAINT "restaurant_delivery_channels_restaurant_id_fkey" FOREIGN KEY ("restaurant_id") REFERENCES "restaurants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
 ALTER TABLE "restaurant_delivery_channels" ADD CONSTRAINT "restaurant_delivery_channels_menu_id_fkey" FOREIGN KEY ("menu_id") REFERENCES "menus"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
 ALTER TABLE "restaurant_delivery_channels" ADD CONSTRAINT "restaurant_delivery_channels_qr_code_id_fkey" FOREIGN KEY ("qr_code_id") REFERENCES "qr_codes"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
