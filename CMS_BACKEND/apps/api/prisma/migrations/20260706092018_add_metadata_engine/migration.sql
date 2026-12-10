/*
  Warnings:

  - You are about to drop the `metadata_fields` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `metadata_records` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `metadata_schemas` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "FieldType" AS ENUM ('TEXT', 'TEXTAREA', 'NUMBER', 'BOOLEAN', 'DATE', 'DATETIME', 'EMAIL', 'PASSWORD', 'JSON', 'RICH_TEXT', 'SELECT', 'MULTI_SELECT', 'UPLOAD', 'RELATION');

-- CreateEnum
CREATE TYPE "RelationType" AS ENUM ('ONE_TO_ONE', 'ONE_TO_MANY', 'MANY_TO_ONE', 'MANY_TO_MANY');

-- CreateEnum
CREATE TYPE "ValidationType" AS ENUM ('REQUIRED', 'MIN', 'MAX', 'REGEX', 'EMAIL', 'UNIQUE');

-- CreateEnum
CREATE TYPE "IndexType" AS ENUM ('NORMAL', 'UNIQUE', 'COMPOSITE');

-- DropForeignKey
ALTER TABLE "metadata_fields" DROP CONSTRAINT "metadata_fields_schema_id_fkey";

-- DropForeignKey
ALTER TABLE "metadata_records" DROP CONSTRAINT "metadata_records_schema_id_fkey";

-- DropTable
DROP TABLE "metadata_fields";

-- DropTable
DROP TABLE "metadata_records";

-- DropTable
DROP TABLE "metadata_schemas";

-- CreateTable
CREATE TABLE "cms_collections" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "table_name" TEXT NOT NULL,
    "description" TEXT,
    "icon" TEXT,
    "created_by" UUID,
    "updated_by" UUID,
    "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP NOT NULL,
    "deleted_at" TIMESTAMP,
    "status" "Status" NOT NULL DEFAULT 'ACTIVE',
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "cms_collections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cms_fields" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "collection_id" UUID NOT NULL,
    "field_name" TEXT NOT NULL,
    "display_name" TEXT NOT NULL,
    "field_type" "FieldType" NOT NULL,
    "description" TEXT,
    "required" BOOLEAN NOT NULL DEFAULT false,
    "unique" BOOLEAN NOT NULL DEFAULT false,
    "indexed" BOOLEAN NOT NULL DEFAULT false,
    "default_value" JSONB,
    "settings" JSONB,
    "created_by" UUID,
    "updated_by" UUID,
    "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP NOT NULL,
    "deleted_at" TIMESTAMP,
    "status" "Status" NOT NULL DEFAULT 'ACTIVE',
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "cms_fields_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cms_relationships" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "source_collection_id" UUID NOT NULL,
    "target_collection_id" UUID NOT NULL,
    "relation_type" "RelationType" NOT NULL,
    "relation_name" TEXT NOT NULL,
    "created_by" UUID,
    "updated_by" UUID,
    "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP NOT NULL,
    "deleted_at" TIMESTAMP,
    "status" "Status" NOT NULL DEFAULT 'ACTIVE',
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "cms_relationships_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cms_validations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "field_id" UUID NOT NULL,
    "validation_type" "ValidationType" NOT NULL,
    "validation_value" JSONB NOT NULL,
    "message" TEXT,
    "created_by" UUID,
    "updated_by" UUID,
    "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP NOT NULL,
    "deleted_at" TIMESTAMP,
    "status" "Status" NOT NULL DEFAULT 'ACTIVE',
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "cms_validations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cms_indexes" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "collection_id" UUID NOT NULL,
    "fields" JSONB NOT NULL,
    "index_type" "IndexType" NOT NULL,
    "created_by" UUID,
    "updated_by" UUID,
    "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP NOT NULL,
    "deleted_at" TIMESTAMP,
    "status" "Status" NOT NULL DEFAULT 'ACTIVE',
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "cms_indexes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "cms_collections_slug_key" ON "cms_collections"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "cms_collections_table_name_key" ON "cms_collections"("table_name");

-- CreateIndex
CREATE INDEX "cms_collections_slug_idx" ON "cms_collections"("slug");

-- CreateIndex
CREATE INDEX "cms_collections_table_name_idx" ON "cms_collections"("table_name");

-- CreateIndex
CREATE INDEX "cms_collections_status_idx" ON "cms_collections"("status");

-- CreateIndex
CREATE INDEX "cms_collections_created_at_idx" ON "cms_collections"("created_at");

-- CreateIndex
CREATE INDEX "cms_collections_updated_at_idx" ON "cms_collections"("updated_at");

-- CreateIndex
CREATE INDEX "cms_collections_deleted_at_idx" ON "cms_collections"("deleted_at");

-- CreateIndex
CREATE INDEX "cms_fields_collection_id_idx" ON "cms_fields"("collection_id");

-- CreateIndex
CREATE INDEX "cms_fields_field_name_idx" ON "cms_fields"("field_name");

-- CreateIndex
CREATE INDEX "cms_fields_field_type_idx" ON "cms_fields"("field_type");

-- CreateIndex
CREATE INDEX "cms_fields_status_idx" ON "cms_fields"("status");

-- CreateIndex
CREATE INDEX "cms_fields_created_at_idx" ON "cms_fields"("created_at");

-- CreateIndex
CREATE INDEX "cms_fields_updated_at_idx" ON "cms_fields"("updated_at");

-- CreateIndex
CREATE INDEX "cms_fields_deleted_at_idx" ON "cms_fields"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "cms_fields_collection_id_field_name_key" ON "cms_fields"("collection_id", "field_name");

-- CreateIndex
CREATE INDEX "cms_relationships_source_collection_id_idx" ON "cms_relationships"("source_collection_id");

-- CreateIndex
CREATE INDEX "cms_relationships_target_collection_id_idx" ON "cms_relationships"("target_collection_id");

-- CreateIndex
CREATE INDEX "cms_relationships_status_idx" ON "cms_relationships"("status");

-- CreateIndex
CREATE INDEX "cms_relationships_created_at_idx" ON "cms_relationships"("created_at");

-- CreateIndex
CREATE INDEX "cms_relationships_updated_at_idx" ON "cms_relationships"("updated_at");

-- CreateIndex
CREATE INDEX "cms_relationships_deleted_at_idx" ON "cms_relationships"("deleted_at");

-- CreateIndex
CREATE INDEX "cms_validations_field_id_idx" ON "cms_validations"("field_id");

-- CreateIndex
CREATE INDEX "cms_validations_status_idx" ON "cms_validations"("status");

-- CreateIndex
CREATE INDEX "cms_validations_created_at_idx" ON "cms_validations"("created_at");

-- CreateIndex
CREATE INDEX "cms_validations_updated_at_idx" ON "cms_validations"("updated_at");

-- CreateIndex
CREATE INDEX "cms_validations_deleted_at_idx" ON "cms_validations"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "cms_validations_field_id_validation_type_key" ON "cms_validations"("field_id", "validation_type");

-- CreateIndex
CREATE INDEX "cms_indexes_collection_id_idx" ON "cms_indexes"("collection_id");

-- CreateIndex
CREATE INDEX "cms_indexes_status_idx" ON "cms_indexes"("status");

-- CreateIndex
CREATE INDEX "cms_indexes_created_at_idx" ON "cms_indexes"("created_at");

-- CreateIndex
CREATE INDEX "cms_indexes_updated_at_idx" ON "cms_indexes"("updated_at");

-- CreateIndex
CREATE INDEX "cms_indexes_deleted_at_idx" ON "cms_indexes"("deleted_at");

-- AddForeignKey
ALTER TABLE "cms_fields" ADD CONSTRAINT "cms_fields_collection_id_fkey" FOREIGN KEY ("collection_id") REFERENCES "cms_collections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cms_relationships" ADD CONSTRAINT "cms_relationships_source_collection_id_fkey" FOREIGN KEY ("source_collection_id") REFERENCES "cms_collections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cms_relationships" ADD CONSTRAINT "cms_relationships_target_collection_id_fkey" FOREIGN KEY ("target_collection_id") REFERENCES "cms_collections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cms_validations" ADD CONSTRAINT "cms_validations_field_id_fkey" FOREIGN KEY ("field_id") REFERENCES "cms_fields"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cms_indexes" ADD CONSTRAINT "cms_indexes_collection_id_fkey" FOREIGN KEY ("collection_id") REFERENCES "cms_collections"("id") ON DELETE CASCADE ON UPDATE CASCADE;
