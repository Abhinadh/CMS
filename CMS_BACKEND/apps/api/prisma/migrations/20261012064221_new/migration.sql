-- CreateEnum
CREATE TYPE "MenuType" AS ENUM ('CMS', 'APPLICATION');

-- CreateEnum
CREATE TYPE "MenuStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- AlterEnum
ALTER TYPE "FieldType" ADD VALUE 'ARRAY';

-- AlterTable
ALTER TABLE "activity_logs" ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "deleted_at" SET DATA TYPE TIMESTAMPTZ;

-- AlterTable
ALTER TABLE "audit_logs" ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "deleted_at" SET DATA TYPE TIMESTAMPTZ;

-- AlterTable
ALTER TABLE "cms_collections" ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "deleted_at" SET DATA TYPE TIMESTAMPTZ;

-- AlterTable
ALTER TABLE "cms_fields" ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "deleted_at" SET DATA TYPE TIMESTAMPTZ;

-- AlterTable
ALTER TABLE "cms_indexes" ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "deleted_at" SET DATA TYPE TIMESTAMPTZ;

-- AlterTable
ALTER TABLE "cms_modules" ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "deleted_at" SET DATA TYPE TIMESTAMPTZ;

-- AlterTable
ALTER TABLE "cms_navigation" ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "deleted_at" SET DATA TYPE TIMESTAMPTZ;

-- AlterTable
ALTER TABLE "cms_preferences" ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "deleted_at" SET DATA TYPE TIMESTAMPTZ;

-- AlterTable
ALTER TABLE "cms_relationships" ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "deleted_at" SET DATA TYPE TIMESTAMPTZ;

-- AlterTable
ALTER TABLE "cms_schema_migrations" ALTER COLUMN "executed_at" SET DATA TYPE TIMESTAMPTZ;

-- AlterTable
ALTER TABLE "cms_settings" ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "deleted_at" SET DATA TYPE TIMESTAMPTZ;

-- AlterTable
ALTER TABLE "cms_validations" ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "deleted_at" SET DATA TYPE TIMESTAMPTZ;

-- AlterTable
ALTER TABLE "feature_flags" ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "deleted_at" SET DATA TYPE TIMESTAMPTZ;

-- AlterTable
ALTER TABLE "notifications" ALTER COLUMN "read_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "deleted_at" SET DATA TYPE TIMESTAMPTZ;

-- AlterTable
ALTER TABLE "permissions" ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "deleted_at" SET DATA TYPE TIMESTAMPTZ;

-- AlterTable
ALTER TABLE "role_permissions" ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "deleted_at" SET DATA TYPE TIMESTAMPTZ;

-- AlterTable
ALTER TABLE "roles" ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "deleted_at" SET DATA TYPE TIMESTAMPTZ;

-- AlterTable
ALTER TABLE "system_configuration" ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "deleted_at" SET DATA TYPE TIMESTAMPTZ;

-- AlterTable
ALTER TABLE "user_roles" ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "deleted_at" SET DATA TYPE TIMESTAMPTZ;

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "created_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "updated_at" SET DATA TYPE TIMESTAMPTZ,
ALTER COLUMN "deleted_at" SET DATA TYPE TIMESTAMPTZ;

-- CreateTable
CREATE TABLE "cms_menus" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "menu_type" "MenuType" NOT NULL,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "status" "MenuStatus" NOT NULL DEFAULT 'ACTIVE',
    "created_by" UUID,
    "updated_by" UUID,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "deleted_at" TIMESTAMPTZ,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "cms_menus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cms_menu_items" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "menu_id" UUID NOT NULL,
    "parent_id" UUID,
    "title" TEXT NOT NULL,
    "route" TEXT NOT NULL,
    "icon" TEXT,
    "module_slug" TEXT,
    "permission_code" TEXT,
    "feature_flag" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_visible" BOOLEAN NOT NULL DEFAULT true,
    "is_external" BOOLEAN NOT NULL DEFAULT false,
    "external_url" TEXT,
    "status" "MenuStatus" NOT NULL DEFAULT 'ACTIVE',
    "created_by" UUID,
    "updated_by" UUID,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "deleted_at" TIMESTAMPTZ,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "cms_menu_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cms_forms" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "schema" JSONB NOT NULL,
    "created_by" UUID,
    "updated_by" UUID,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "deleted_at" TIMESTAMPTZ,
    "status" "Status" NOT NULL DEFAULT 'ACTIVE',
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "cms_forms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ui_themes" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "primary_color" TEXT NOT NULL,
    "radius" TEXT NOT NULL,
    "border_width" TEXT NOT NULL,
    "font_family" TEXT NOT NULL,
    "shadow_preset" TEXT NOT NULL,
    "transition_speed" TEXT NOT NULL,
    "config" JSONB NOT NULL,
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "created_by" UUID,
    "updated_by" UUID,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "deleted_at" TIMESTAMPTZ,
    "status" "Status" NOT NULL DEFAULT 'ACTIVE',
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "ui_themes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "cms_menus_slug_key" ON "cms_menus"("slug");

-- CreateIndex
CREATE INDEX "cms_menus_slug_idx" ON "cms_menus"("slug");

-- CreateIndex
CREATE INDEX "cms_menus_menu_type_idx" ON "cms_menus"("menu_type");

-- CreateIndex
CREATE INDEX "cms_menus_status_idx" ON "cms_menus"("status");

-- CreateIndex
CREATE INDEX "cms_menus_created_at_idx" ON "cms_menus"("created_at");

-- CreateIndex
CREATE INDEX "cms_menus_updated_at_idx" ON "cms_menus"("updated_at");

-- CreateIndex
CREATE INDEX "cms_menus_deleted_at_idx" ON "cms_menus"("deleted_at");

-- CreateIndex
CREATE INDEX "cms_menu_items_menu_id_idx" ON "cms_menu_items"("menu_id");

-- CreateIndex
CREATE INDEX "cms_menu_items_parent_id_idx" ON "cms_menu_items"("parent_id");

-- CreateIndex
CREATE INDEX "cms_menu_items_route_idx" ON "cms_menu_items"("route");

-- CreateIndex
CREATE INDEX "cms_menu_items_permission_code_idx" ON "cms_menu_items"("permission_code");

-- CreateIndex
CREATE INDEX "cms_menu_items_status_idx" ON "cms_menu_items"("status");

-- CreateIndex
CREATE INDEX "cms_menu_items_created_at_idx" ON "cms_menu_items"("created_at");

-- CreateIndex
CREATE INDEX "cms_menu_items_updated_at_idx" ON "cms_menu_items"("updated_at");

-- CreateIndex
CREATE INDEX "cms_menu_items_deleted_at_idx" ON "cms_menu_items"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "cms_forms_slug_key" ON "cms_forms"("slug");

-- CreateIndex
CREATE INDEX "cms_forms_status_idx" ON "cms_forms"("status");

-- CreateIndex
CREATE INDEX "cms_forms_created_at_idx" ON "cms_forms"("created_at");

-- CreateIndex
CREATE INDEX "cms_forms_updated_at_idx" ON "cms_forms"("updated_at");

-- CreateIndex
CREATE INDEX "cms_forms_deleted_at_idx" ON "cms_forms"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "ui_themes_name_key" ON "ui_themes"("name");

-- CreateIndex
CREATE INDEX "ui_themes_status_idx" ON "ui_themes"("status");

-- CreateIndex
CREATE INDEX "ui_themes_created_at_idx" ON "ui_themes"("created_at");

-- CreateIndex
CREATE INDEX "ui_themes_updated_at_idx" ON "ui_themes"("updated_at");

-- CreateIndex
CREATE INDEX "ui_themes_deleted_at_idx" ON "ui_themes"("deleted_at");

-- AddForeignKey
ALTER TABLE "cms_menu_items" ADD CONSTRAINT "cms_menu_items_menu_id_fkey" FOREIGN KEY ("menu_id") REFERENCES "cms_menus"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cms_menu_items" ADD CONSTRAINT "cms_menu_items_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "cms_menu_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

