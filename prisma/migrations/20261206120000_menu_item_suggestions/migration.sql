-- AlterTable
ALTER TABLE "restaurants" ADD COLUMN IF NOT EXISTS "menu_item_suggestions_enabled" BOOLEAN NOT NULL DEFAULT false;

-- CreateEnum
DO $$ BEGIN
  CREATE TYPE "MenuSuggestionPairSource" AS ENUM ('AI', 'MANUAL');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE "MenuSuggestionEventType" AS ENUM ('IMPRESSION', 'ADD', 'DISMISS');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- CreateTable
CREATE TABLE IF NOT EXISTS "menu_item_suggestion_pairs" (
    "id" SERIAL NOT NULL,
    "restaurant_id" INTEGER NOT NULL,
    "menu_id" INTEGER NOT NULL,
    "source_item_id" INTEGER NOT NULL,
    "suggested_item_id" INTEGER NOT NULL,
    "source" "MenuSuggestionPairSource" NOT NULL DEFAULT 'AI',
    "confidence" DOUBLE PRECISION,
    "reason" TEXT,
    "provider" TEXT,
    "model" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "menu_item_suggestion_pairs_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "menu_item_suggestion_blacklist" (
    "id" SERIAL NOT NULL,
    "restaurant_id" INTEGER NOT NULL,
    "source_item_id" INTEGER NOT NULL,
    "blocked_item_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "menu_item_suggestion_blacklist_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "menu_item_suggestion_events" (
    "id" SERIAL NOT NULL,
    "restaurant_id" INTEGER NOT NULL,
    "menu_id" INTEGER NOT NULL,
    "source_item_id" INTEGER NOT NULL,
    "suggested_item_id" INTEGER NOT NULL,
    "event" "MenuSuggestionEventType" NOT NULL,
    "session_key" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "menu_item_suggestion_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "menu_item_suggestion_pairs_source_item_id_suggested_item_id_key"
  ON "menu_item_suggestion_pairs"("source_item_id", "suggested_item_id");
CREATE INDEX IF NOT EXISTS "menu_item_suggestion_pairs_restaurant_id_source_item_id_idx"
  ON "menu_item_suggestion_pairs"("restaurant_id", "source_item_id");
CREATE INDEX IF NOT EXISTS "menu_item_suggestion_pairs_menu_id_source_item_id_idx"
  ON "menu_item_suggestion_pairs"("menu_id", "source_item_id");

CREATE UNIQUE INDEX IF NOT EXISTS "menu_item_suggestion_blacklist_source_item_id_blocked_item_id_key"
  ON "menu_item_suggestion_blacklist"("source_item_id", "blocked_item_id");
CREATE INDEX IF NOT EXISTS "menu_item_suggestion_blacklist_restaurant_id_source_item_id_idx"
  ON "menu_item_suggestion_blacklist"("restaurant_id", "source_item_id");

CREATE INDEX IF NOT EXISTS "menu_item_suggestion_events_restaurant_id_created_at_idx"
  ON "menu_item_suggestion_events"("restaurant_id", "created_at");
CREATE INDEX IF NOT EXISTS "menu_item_suggestion_events_restaurant_id_source_item_id_suggested_item_id_idx"
  ON "menu_item_suggestion_events"("restaurant_id", "source_item_id", "suggested_item_id");
CREATE INDEX IF NOT EXISTS "menu_item_suggestion_events_menu_id_created_at_idx"
  ON "menu_item_suggestion_events"("menu_id", "created_at");

-- AddForeignKey
DO $$ BEGIN
  ALTER TABLE "menu_item_suggestion_pairs"
    ADD CONSTRAINT "menu_item_suggestion_pairs_restaurant_id_fkey"
    FOREIGN KEY ("restaurant_id") REFERENCES "restaurants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  ALTER TABLE "menu_item_suggestion_pairs"
    ADD CONSTRAINT "menu_item_suggestion_pairs_source_item_id_fkey"
    FOREIGN KEY ("source_item_id") REFERENCES "menu_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  ALTER TABLE "menu_item_suggestion_pairs"
    ADD CONSTRAINT "menu_item_suggestion_pairs_suggested_item_id_fkey"
    FOREIGN KEY ("suggested_item_id") REFERENCES "menu_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  ALTER TABLE "menu_item_suggestion_blacklist"
    ADD CONSTRAINT "menu_item_suggestion_blacklist_restaurant_id_fkey"
    FOREIGN KEY ("restaurant_id") REFERENCES "restaurants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  ALTER TABLE "menu_item_suggestion_blacklist"
    ADD CONSTRAINT "menu_item_suggestion_blacklist_source_item_id_fkey"
    FOREIGN KEY ("source_item_id") REFERENCES "menu_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  ALTER TABLE "menu_item_suggestion_blacklist"
    ADD CONSTRAINT "menu_item_suggestion_blacklist_blocked_item_id_fkey"
    FOREIGN KEY ("blocked_item_id") REFERENCES "menu_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  ALTER TABLE "menu_item_suggestion_events"
    ADD CONSTRAINT "menu_item_suggestion_events_restaurant_id_fkey"
    FOREIGN KEY ("restaurant_id") REFERENCES "restaurants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  ALTER TABLE "menu_item_suggestion_events"
    ADD CONSTRAINT "menu_item_suggestion_events_source_item_id_fkey"
    FOREIGN KEY ("source_item_id") REFERENCES "menu_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  ALTER TABLE "menu_item_suggestion_events"
    ADD CONSTRAINT "menu_item_suggestion_events_suggested_item_id_fkey"
    FOREIGN KEY ("suggested_item_id") REFERENCES "menu_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;
