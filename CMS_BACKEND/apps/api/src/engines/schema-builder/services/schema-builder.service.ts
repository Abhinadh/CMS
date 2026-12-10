import {
  Injectable,
  NotFoundException,
  ConflictException,
  InternalServerErrorException,
  BadRequestException,
  HttpException,
} from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma.service';
import { SqlGeneratorService } from './sql-generator.service';
import { MigrationService } from './migration.service';
import { Status } from '@prisma/client';
import { validateCollectionTableName, validateIdentifier, validateNotReserved } from '../../metadata-engine/utils/identifier-validator';

@Injectable()
export class SchemaBuilderService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly sqlGenerator: SqlGeneratorService,
    private readonly migrationService: MigrationService,
  ) {}

  async getCollectionMetadata(collectionId: string) {
    const collection = await this.prisma.client.cmsCollection.findFirst({
      where: { id: collectionId, deletedAt: null },
      include: {
        fields: {
          where: { deletedAt: null },
          include: { validations: { where: { deletedAt: null } } },
        },
        sourceRelationships: {
          where: { deletedAt: null },
          include: { targetCollection: true },
        },
        indexes: {
          where: { deletedAt: null },
        },
      },
    });

    if (!collection) {
      throw new NotFoundException(`Collection with ID ${collectionId} not found`);
    }

    validateCollectionTableName(collection.tableName);
    for (const rel of collection.sourceRelationships || []) {
      validateCollectionTableName(rel.targetCollection.tableName);
    }

    return collection;
  }

  async checkTableExists(tableName: string): Promise<boolean> {
    const sanitized = this.sqlGenerator.sanitizeIdentifier(tableName);
    const query = `SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = '${sanitized}')`;
    const res = (await this.prisma.client.$queryRawUnsafe(query)) as any[];
    return res[0]?.exists === true;
  }

  async generateSqlPreview(collectionId: string): Promise<string> {
    const collection = await this.getCollectionMetadata(collectionId);
    const createSql = this.sqlGenerator.generateCreateTableSql(collection);
    const relSql = this.sqlGenerator.generateRelationshipsSql(collection);

    return [...createSql, ...relSql].join('\n\n');
  }

  async buildSchema(collectionId: string, userId?: string): Promise<any> {
    const collection = await this.getCollectionMetadata(collectionId);
    const tableName = collection.tableName;

    const exists = await this.checkTableExists(tableName);
    if (exists) {
      throw new ConflictException(`Physical table "${tableName}" already exists in the database.`);
    }

    const createSql = this.sqlGenerator.generateCreateTableSql(collection);
    const relSql = this.sqlGenerator.generateRelationshipsSql(collection);
    const allSql = [...createSql, ...relSql];
    const fullSqlText = allSql.join('\n\n');

    try {
      // Execute DDL + status update atomically
      await this.prisma.client.$transaction(async (tx: any) => {
        for (const statement of allSql) {
          await tx.$executeRawUnsafe(statement);
        }
        await tx.cmsCollection.update({
          where: { id: collectionId },
          data: {
            status: Status.ACTIVE,
            updatedBy: userId,
            version: { increment: 1 },
          },
        });
      });
    } catch (error) {
      // Log migration failure separately — do NOT throw from here before logging
      try {
        await this.migrationService.logMigration(collectionId, fullSqlText, 'FAILED', userId);
      } catch (logErr) {
        console.error('Migration log (FAILED) could not be written:', logErr);
      }
      throw new InternalServerErrorException(`Failed to build schema: ${error.message}`);
    }

    // Log success separately so a log failure doesn't fail the whole operation
    try {
      await this.migrationService.logMigration(collectionId, fullSqlText, 'SUCCESS', userId);
    } catch (logErr) {
      console.error('Migration log (SUCCESS) could not be written:', logErr);
    }

    return { success: true, message: `Table "${tableName}" created successfully.` };
  }

  async rebuildSchema(collectionId: string, userId?: string): Promise<any> {
    const collection = await this.getCollectionMetadata(collectionId);
    const tableName = collection.tableName;

    const dropSql = this.sqlGenerator.generateDropTableSql(collection);
    const createSql = this.sqlGenerator.generateCreateTableSql(collection);
    const relSql = this.sqlGenerator.generateRelationshipsSql(collection);
    const allSql = [...dropSql, ...createSql, ...relSql];
    const fullSqlText = allSql.join('\n\n');

    try {
      await this.prisma.client.$transaction(async (tx: any) => {
        for (const statement of allSql) {
          await tx.$executeRawUnsafe(statement);
        }
        await tx.cmsCollection.update({
          where: { id: collectionId },
          data: {
            status: Status.ACTIVE,
            updatedBy: userId,
            version: { increment: 1 },
          },
        });
      });
    } catch (error) {
      try {
        await this.migrationService.logMigration(collectionId, fullSqlText, 'FAILED', userId);
      } catch (logErr) {
        console.error('Migration log (FAILED) could not be written:', logErr);
      }
      throw new InternalServerErrorException(`Failed to rebuild schema: ${error.message}`);
    }

    try {
      await this.migrationService.logMigration(collectionId, fullSqlText, 'SUCCESS', userId);
    } catch (logErr) {
      console.error('Migration log (SUCCESS) could not be written:', logErr);
    }

    return { success: true, message: `Table "${tableName}" dropped and rebuilt successfully.` };
  }

  async syncSchema(collectionId: string, userId?: string): Promise<any> {
    const collection = await this.getCollectionMetadata(collectionId);
    const tableName = collection.tableName;

    const exists = await this.checkTableExists(tableName);
    if (!exists) {
      return this.buildSchema(collectionId, userId);
    }

    const sanitizedTable = this.sqlGenerator.sanitizeIdentifier(tableName);
    const columnQuery = `
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_schema = 'public' AND table_name = '${sanitizedTable}'
    `;
    const physicalColumns = (await this.prisma.client.$queryRawUnsafe(columnQuery)) as Array<{
      column_name: string;
      data_type: string;
    }>;
    const existingColNames = new Set(physicalColumns.map((c) => c.column_name.toLowerCase()));

    const alterStatements: string[] = [];

    if (collection.fields) {
      for (const field of collection.fields) {
        if (field.fieldName === 'id') continue;
        if (field.fieldType === 'RELATION') continue;

        const colName = this.sqlGenerator.sanitizeIdentifier(field.fieldName);
        const colType = this.sqlGenerator['fieldMapper'].mapField(field.fieldType);
        if (!existingColNames.has(colName.toLowerCase())) {
          let colDef = `ALTER TABLE "${tableName}" ADD COLUMN "${colName}" ${colType}`;
          if (field.unique) {
            colDef += ' UNIQUE';
          }
          alterStatements.push(colDef);

          const hasUniqueValidation = field.validations && field.validations.some((v: any) => v.validationType === 'UNIQUE');
          if (hasUniqueValidation && !field.unique) {
            alterStatements.push(`CREATE UNIQUE INDEX "idx_${tableName}_${colName}_unique" ON "${tableName}"("${colName}") WHERE deleted_at IS NULL;`);
          } else if (field.indexed && !field.unique && !hasUniqueValidation) {
            alterStatements.push(`CREATE INDEX "idx_${tableName}_${colName}" ON "${tableName}"("${colName}");`);
          }
        } else {
          const physicalCol = physicalColumns.find(
            (c) => c.column_name.toLowerCase() === colName.toLowerCase()
          );
          if (physicalCol) {
            const mapPhysicalToComparison = (dataType: string): string => {
              const norm = dataType.toLowerCase();
              if (norm.includes('character varying') || norm.includes('varchar')) return 'VARCHAR(255)';
              if (norm.includes('timestamp') || norm.includes('timestamptz')) return 'TIMESTAMPTZ';
              if (norm.includes('numeric') || norm.includes('decimal')) return 'NUMERIC';
              if (norm.includes('json')) return 'JSONB';
              if (norm.includes('uuid')) return 'UUID';
              if (norm.includes('boolean')) return 'BOOLEAN';
              if (norm.includes('date')) return 'DATE';
              if (norm.includes('text')) return 'TEXT';
              return norm;
            };

            const physicalTypeNorm = mapPhysicalToComparison(physicalCol.data_type);
            const expectedTypeNorm = colType.toUpperCase();

            if (expectedTypeNorm !== physicalTypeNorm.toUpperCase()) {
              let castUsing = '';
              if (['NUMERIC', 'BOOLEAN', 'DATE', 'TIMESTAMPTZ', 'UUID', 'JSONB'].includes(expectedTypeNorm)) {
                castUsing = ` USING (CASE WHEN trim(cast("${colName}" as text)) = '' THEN NULL ELSE "${colName}"::${colType} END)`;
              } else {
                castUsing = ` USING ("${colName}"::${colType})`;
              }
              alterStatements.push(
                `ALTER TABLE "${tableName}" ALTER COLUMN "${colName}" TYPE ${colType}${castUsing};`
              );
            }
          }
        }
      }
    }

    if (collection.sourceRelationships) {
      for (const rel of collection.sourceRelationships) {
        const targetTable = this.sqlGenerator.sanitizeIdentifier(rel.targetCollection.tableName);
        const relationName = this.sqlGenerator.sanitizeIdentifier(rel.relationName);

        if (rel.relationType === 'MANY_TO_ONE' || rel.relationType === 'ONE_TO_ONE') {
          const fkCol = `${relationName}_id`;
          if (!existingColNames.has(fkCol.toLowerCase())) {
            alterStatements.push(`ALTER TABLE "${tableName}" ADD COLUMN IF NOT EXISTS "${fkCol}" UUID;`);
            alterStatements.push(`ALTER TABLE "${tableName}" ADD CONSTRAINT "fk_${tableName}_${relationName}" FOREIGN KEY ("${fkCol}") REFERENCES "${targetTable}"(id) ON UPDATE CASCADE ON DELETE RESTRICT;`);
          }
        } else if (rel.relationType === 'ONE_TO_MANY') {
          const fkCol = `${tableName}_id`;
          const targetColQuery = `
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_schema = 'public' AND table_name = '${targetTable}'
          `;
          const targetPhysicalColumns = (await this.prisma.client.$queryRawUnsafe(targetColQuery)) as Array<{
            column_name: string;
          }>;
          const targetExistingColNames = new Set(targetPhysicalColumns.map((c) => c.column_name.toLowerCase()));

          if (!targetExistingColNames.has(fkCol.toLowerCase())) {
            alterStatements.push(`ALTER TABLE "${targetTable}" ADD COLUMN IF NOT EXISTS "${fkCol}" UUID;`);
            alterStatements.push(`ALTER TABLE "${targetTable}" ADD CONSTRAINT "fk_${targetTable}_${tableName}" FOREIGN KEY ("${fkCol}") REFERENCES "${tableName}"(id) ON UPDATE CASCADE ON DELETE RESTRICT;`);
          }
        }
      }
    }

    if (alterStatements.length === 0) {
      return { success: true, message: `Database table "${tableName}" is already up to date.` };
    }

    const fullSqlText = alterStatements.join('\n\n');

    try {
      await this.prisma.client.$transaction(async (tx: any) => {
        for (const statement of alterStatements) {
          await tx.$executeRawUnsafe(statement);
        }
        await tx.cmsCollection.update({
          where: { id: collectionId },
          data: {
            status: Status.ACTIVE,
            updatedBy: userId,
            version: { increment: 1 },
          },
        });
      });
    } catch (error) {
      try {
        await this.migrationService.logMigration(collectionId, fullSqlText, 'FAILED', userId);
      } catch (logErr) {
        console.error('Migration log (FAILED) could not be written:', logErr);
      }
      throw new InternalServerErrorException(`Failed to sync schema: ${error.message}`);
    }

    try {
      await this.migrationService.logMigration(collectionId, fullSqlText, 'SUCCESS', userId);
    } catch (logErr) {
      console.error('Migration log (SUCCESS) could not be written:', logErr);
    }

    return { success: true, message: `Table "${tableName}" updated successfully with ${alterStatements.length} statements.` };
  }


  async getSchemaStatus(collectionId: string): Promise<any> {
    const collection = await this.getCollectionMetadata(collectionId);
    const physicalTableExists = await this.checkTableExists(collection.tableName);
    const history = await this.migrationService.getMigrationsByCollection(collectionId);

    return {
      collectionId: collection.id,
      name: collection.name,
      tableName: collection.tableName,
      metadataStatus: collection.status,
      physicalTableExists,
      migrationsCount: history.length,
      history,
    };
  }

  /**
   * Atomic create-and-build endpoint:
   * Validates everything, creates collection (PENDING), creates fields and relationships,
   * builds physical table, then marks ACTIVE. Rolls back metadata on any pre-build failure.
   */
  async createAndBuild(
    payload: {
      collection: {
        name: string;
        slug: string;
        tableName: string;
        description?: string;
        icon?: string;
      };
      fields?: Array<{
        fieldName: string;
        displayName: string;
        fieldType: string;
        required?: boolean;
        unique?: boolean;
        indexed?: boolean;
        settings?: { options?: string[] } | null;
      }>;
      relationships?: Array<{
        targetCollectionId: string;
        relationType: string;
        relationName: string;
      }>;
    },
    userId?: string,
  ): Promise<any> {
    const { collection: collectionData, fields = [], relationships = [] } = payload;

    // ── 1. Validate all identifiers upfront ─────────────────────────────────
    validateIdentifier(collectionData.slug, 'slug');
    validateCollectionTableName(collectionData.tableName);

    for (const field of fields) {
      if (!field.fieldName || !field.displayName) {
        throw new BadRequestException('Every field must have a fieldName and displayName.');
      }
      validateIdentifier(field.fieldName, 'fieldName');
      validateNotReserved(field.fieldName, 'fieldName');
      if (field.fieldType === 'SELECT' || field.fieldType === 'MULTI_SELECT') {
        const options = field.settings?.options;
        if (!Array.isArray(options) || options.map((option) => String(option).trim()).filter(Boolean).length === 0) {
          throw new BadRequestException(`Field "${field.fieldName}" requires at least one enum option.`);
        }
      }
    }

    for (const rel of relationships) {
      if (!rel.relationName || !rel.targetCollectionId) {
        throw new BadRequestException('Every relationship must have a relationName and targetCollectionId.');
      }
      validateIdentifier(rel.relationName, 'relationName');
    }

    // Duplicate field name check upfront
    const fieldNames = fields.map((f) => f.fieldName);
    if (new Set(fieldNames).size !== fieldNames.length) {
      throw new BadRequestException('Duplicate field names detected in the request.');
    }

    // Duplicate relationship name check upfront
    const relNames = relationships.map((r) => r.relationName);
    if (new Set(relNames).size !== relNames.length) {
      throw new BadRequestException('Duplicate relationship names detected in the request.');
    }

    // ── 2. Check slug/tableName uniqueness ──────────────────────────────────
    const existingSlug = await this.prisma.client.cmsCollection.findFirst({
      where: { slug: collectionData.slug, deletedAt: null },
    });
    if (existingSlug) {
      throw new ConflictException(`Collection slug "${collectionData.slug}" is already in use.`);
    }

    const existingTable = await this.prisma.client.cmsCollection.findFirst({
      where: { tableName: collectionData.tableName, deletedAt: null },
    });
    if (existingTable) {
      throw new ConflictException(`Table name "${collectionData.tableName}" is already in use.`);
    }

    // Check physical table doesn't already exist
    const physicalExists = await this.checkTableExists(collectionData.tableName);
    if (physicalExists) {
      throw new ConflictException(
        `A physical PostgreSQL table named "${collectionData.tableName}" already exists.`
      );
    }

    // Validate relationship targets exist
    if (relationships.length > 0) {
      const targetIds = relationships.map((r: any) => r.targetCollectionId);
      const targets = await this.prisma.client.cmsCollection.findMany({
        where: { id: { in: targetIds }, deletedAt: null },
      });
      
      const foundIds = new Set(targets.map((t: any) => t.id));
      for (const rel of relationships) {
        if (!foundIds.has(rel.targetCollectionId)) {
          throw new NotFoundException(
            `Relationship target collection with ID "${rel.targetCollectionId}" not found.`
          );
        }
      }
    }

    let collectionId: string | undefined;
    let fullSqlText = '';

    try {
      await this.prisma.client.$transaction(async (tx: any) => {
        // ── 3. Create collection metadata as PENDING ─────────────────────────
        const createdCollection = await tx.cmsCollection.create({
          data: {
            name: collectionData.name,
            slug: collectionData.slug,
            tableName: collectionData.tableName,
            description: collectionData.description,
            icon: collectionData.icon ?? 'Database',
            status: 'PENDING' as any,
            createdBy: userId,
            updatedBy: userId,
            version: 1,
          },
        });

        collectionId = createdCollection.id;

        // ── 4. Create fields metadata ─────────────────────────────────────────
        for (const field of fields) {
          await tx.cmsField.create({
            data: {
              collectionId,
              fieldName: field.fieldName,
              displayName: field.displayName,
              fieldType: field.fieldType as any,
              required: field.required ?? false,
              unique: field.unique ?? false,
              indexed: field.indexed ?? false,
              settings: field.settings
                ? { ...field.settings, options: [...new Set((field.settings.options || []).map((option) => String(option).trim()).filter(Boolean))] }
                : undefined,
              createdBy: userId,
              updatedBy: userId,
              version: 1,
            },
          });
        }

        // ── 5. Create relationships metadata ──────────────────────────────────
        for (const rel of relationships) {
          await tx.cmsRelationship.create({
            data: {
              sourceCollectionId: collectionId,
              targetCollectionId: rel.targetCollectionId,
              relationType: rel.relationType as any,
              relationName: rel.relationName,
              createdBy: userId,
              updatedBy: userId,
              version: 1,
            },
          });
        }

        // Fetch fully loaded collection metadata inside transaction context
        const collectionMetadata = await tx.cmsCollection.findFirst({
          where: { id: collectionId, deletedAt: null },
          include: {
            fields: {
              where: { deletedAt: null },
              include: { validations: { where: { deletedAt: null } } },
            },
            sourceRelationships: {
              where: { deletedAt: null },
              include: { targetCollection: true },
            },
            indexes: {
              where: { deletedAt: null },
            },
          },
        });

        if (!collectionMetadata) {
          throw new NotFoundException(`Collection with ID ${collectionId} not found during build.`);
        }

        // ── 6. Generate and execute DDL inside transaction ─────────────────────
        const createSql = this.sqlGenerator.generateCreateTableSql(collectionMetadata);
        const relSql = this.sqlGenerator.generateRelationshipsSql(collectionMetadata);
        const allSql = [...createSql, ...relSql];
        fullSqlText = allSql.join('\n\n');

        for (const statement of allSql) {
          await tx.$executeRawUnsafe(statement);
        }

        // ── 7. Update status to ACTIVE ────────────────────────────────────────
        await tx.cmsCollection.update({
          where: { id: collectionId },
          data: {
            status: Status.ACTIVE,
            updatedBy: userId,
            version: { increment: 1 },
          },
        });
      });
    } catch (err: any) {
      if (err?.code === 'P2002') {
        throw new ConflictException('A collection with the same slug or table name already exists.');
      }
      if (err instanceof HttpException) {
        throw err;
      }
      throw new InternalServerErrorException(`Schema build failed: ${err.message}`);
    }

    // ── 8. Log success migration outside transaction ────────────────────────
    if (collectionId) {
      try {
        await this.migrationService.logMigration(collectionId, fullSqlText, 'SUCCESS', userId);
      } catch (logErr) {
        console.error('Migration log (SUCCESS) could not be written:', logErr);
      }
    }

    const finalCollection = await this.getCollectionMetadata(collectionId!);
    return {
      success: true,
      message: `Table "${finalCollection.tableName}" created successfully.`,
      collection: finalCollection,
    };
  }
}
