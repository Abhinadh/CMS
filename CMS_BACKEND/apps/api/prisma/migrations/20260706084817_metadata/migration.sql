-- CreateTable
CREATE TABLE "metadata_schemas" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "settings" TEXT,
    "created_by" UUID,
    "updated_by" UUID,
    "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP NOT NULL,
    "deleted_at" TIMESTAMP,
    "status" "Status" NOT NULL DEFAULT 'ACTIVE',
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "metadata_schemas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "metadata_fields" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "schema_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "validation_rules" TEXT,
    "default_value" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "widget_type" TEXT,
    "created_by" UUID,
    "updated_by" UUID,
    "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP NOT NULL,
    "deleted_at" TIMESTAMP,
    "status" "Status" NOT NULL DEFAULT 'ACTIVE',
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "metadata_fields_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "metadata_records" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "schema_id" UUID NOT NULL,
    "data" TEXT NOT NULL,
    "created_by" UUID,
    "updated_by" UUID,
    "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP NOT NULL,
    "deleted_at" TIMESTAMP,
    "status" "Status" NOT NULL DEFAULT 'ACTIVE',
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "metadata_records_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "metadata_schemas_name_key" ON "metadata_schemas"("name");

-- CreateIndex
CREATE UNIQUE INDEX "metadata_schemas_slug_key" ON "metadata_schemas"("slug");

-- CreateIndex
CREATE INDEX "metadata_schemas_status_idx" ON "metadata_schemas"("status");

-- CreateIndex
CREATE INDEX "metadata_schemas_created_at_idx" ON "metadata_schemas"("created_at");

-- CreateIndex
CREATE INDEX "metadata_schemas_updated_at_idx" ON "metadata_schemas"("updated_at");

-- CreateIndex
CREATE INDEX "metadata_schemas_deleted_at_idx" ON "metadata_schemas"("deleted_at");

-- CreateIndex
CREATE INDEX "metadata_fields_status_idx" ON "metadata_fields"("status");

-- CreateIndex
CREATE INDEX "metadata_fields_created_at_idx" ON "metadata_fields"("created_at");

-- CreateIndex
CREATE INDEX "metadata_fields_updated_at_idx" ON "metadata_fields"("updated_at");

-- CreateIndex
CREATE INDEX "metadata_fields_deleted_at_idx" ON "metadata_fields"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "metadata_fields_schema_id_name_key" ON "metadata_fields"("schema_id", "name");

-- CreateIndex
CREATE INDEX "metadata_records_status_idx" ON "metadata_records"("status");

-- CreateIndex
CREATE INDEX "metadata_records_created_at_idx" ON "metadata_records"("created_at");

-- CreateIndex
CREATE INDEX "metadata_records_updated_at_idx" ON "metadata_records"("updated_at");

-- CreateIndex
CREATE INDEX "metadata_records_deleted_at_idx" ON "metadata_records"("deleted_at");

-- AddForeignKey
ALTER TABLE "metadata_fields" ADD CONSTRAINT "metadata_fields_schema_id_fkey" FOREIGN KEY ("schema_id") REFERENCES "metadata_schemas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "metadata_records" ADD CONSTRAINT "metadata_records_schema_id_fkey" FOREIGN KEY ("schema_id") REFERENCES "metadata_schemas"("id") ON DELETE CASCADE ON UPDATE CASCADE;
