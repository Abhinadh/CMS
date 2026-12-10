-- CreateTable
CREATE TABLE "cms_schema_migrations" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "collection_id" UUID NOT NULL,
    "sql" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "executed_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "executed_by" UUID,

    CONSTRAINT "cms_schema_migrations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "cms_schema_migrations_collection_id_idx" ON "cms_schema_migrations"("collection_id");

-- AddForeignKey
ALTER TABLE "cms_schema_migrations" ADD CONSTRAINT "cms_schema_migrations_collection_id_fkey" FOREIGN KEY ("collection_id") REFERENCES "cms_collections"("id") ON DELETE CASCADE ON UPDATE CASCADE;
