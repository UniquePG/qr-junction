-- AlterTable
ALTER TABLE "restaurants" ADD COLUMN "item_reviews_enabled" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "restaurants" ADD COLUMN "overall_reviews_enabled" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "restaurants" ADD COLUMN "rating_avg" DECIMAL(3,2);
ALTER TABLE "restaurants" ADD COLUMN "rating_count" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "restaurants" ADD COLUMN "review_ai_analysis" JSONB;

-- AlterTable
ALTER TABLE "menu_items" ADD COLUMN "show_rating_on_menu" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "menu_items" ADD COLUMN "rating_avg" DECIMAL(3,2);
ALTER TABLE "menu_items" ADD COLUMN "rating_count" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "dish_reviews" (
    "id" SERIAL NOT NULL,
    "restaurant_id" INTEGER NOT NULL,
    "menu_id" INTEGER NOT NULL,
    "menu_item_id" INTEGER,
    "item_name" TEXT NOT NULL,
    "variant_label" TEXT,
    "order_id" INTEGER NOT NULL,
    "order_item_id" INTEGER NOT NULL,
    "customer_id" INTEGER,
    "table_number" VARCHAR(64),
    "rating" INTEGER NOT NULL,
    "feedback" TEXT NOT NULL DEFAULT '',
    "selected_suggestions" JSONB,
    "suggestion_language" VARCHAR(16),
    "sentiment" VARCHAR(32),
    "ai_tags" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dish_reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "restaurant_experience_reviews" (
    "id" SERIAL NOT NULL,
    "restaurant_id" INTEGER NOT NULL,
    "menu_id" INTEGER,
    "order_id" INTEGER,
    "customer_id" INTEGER,
    "table_number" VARCHAR(64),
    "guest_name" VARCHAR(80),
    "guest_phone" VARCHAR(32),
    "guest_session_key" VARCHAR(64),
    "rating" INTEGER NOT NULL,
    "feedback" TEXT NOT NULL DEFAULT '',
    "selected_suggestions" JSONB,
    "suggestion_language" VARCHAR(16),
    "aspect_tags" JSONB,
    "sentiment" VARCHAR(32),
    "category" VARCHAR(64),
    "urgency" VARCHAR(16),
    "ai_reply" TEXT,
    "ai_analysis" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "restaurant_experience_reviews_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "dish_reviews_order_item_id_key" ON "dish_reviews"("order_item_id");
CREATE INDEX "dish_reviews_restaurant_id_created_at_idx" ON "dish_reviews"("restaurant_id", "created_at" DESC);
CREATE INDEX "dish_reviews_menu_item_id_created_at_idx" ON "dish_reviews"("menu_item_id", "created_at" DESC);
CREATE INDEX "dish_reviews_order_id_idx" ON "dish_reviews"("order_id");

CREATE UNIQUE INDEX "restaurant_experience_reviews_order_id_key" ON "restaurant_experience_reviews"("order_id");
CREATE INDEX "restaurant_experience_reviews_restaurant_id_created_at_idx" ON "restaurant_experience_reviews"("restaurant_id", "created_at" DESC);
CREATE INDEX "restaurant_experience_reviews_restaurant_id_rating_idx" ON "restaurant_experience_reviews"("restaurant_id", "rating");
CREATE INDEX "restaurant_experience_reviews_guest_session_key_restaurant_id_idx" ON "restaurant_experience_reviews"("guest_session_key", "restaurant_id");

-- AddForeignKey
ALTER TABLE "dish_reviews" ADD CONSTRAINT "dish_reviews_restaurant_id_fkey" FOREIGN KEY ("restaurant_id") REFERENCES "restaurants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "dish_reviews" ADD CONSTRAINT "dish_reviews_menu_id_fkey" FOREIGN KEY ("menu_id") REFERENCES "menus"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "dish_reviews" ADD CONSTRAINT "dish_reviews_menu_item_id_fkey" FOREIGN KEY ("menu_item_id") REFERENCES "menu_items"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "dish_reviews" ADD CONSTRAINT "dish_reviews_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "menu_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "dish_reviews" ADD CONSTRAINT "dish_reviews_order_item_id_fkey" FOREIGN KEY ("order_item_id") REFERENCES "menu_order_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "dish_reviews" ADD CONSTRAINT "dish_reviews_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "restaurant_experience_reviews" ADD CONSTRAINT "restaurant_experience_reviews_restaurant_id_fkey" FOREIGN KEY ("restaurant_id") REFERENCES "restaurants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "restaurant_experience_reviews" ADD CONSTRAINT "restaurant_experience_reviews_menu_id_fkey" FOREIGN KEY ("menu_id") REFERENCES "menus"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "restaurant_experience_reviews" ADD CONSTRAINT "restaurant_experience_reviews_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "menu_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "restaurant_experience_reviews" ADD CONSTRAINT "restaurant_experience_reviews_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;
