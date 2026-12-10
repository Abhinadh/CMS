import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { BaseService } from '../../../shared/base.service';
import { PrismaService } from '../../../shared/prisma.service';
import { CacheService } from '../../../core/cache/cache.service';
import { validateCollectionTableName, validateIdentifier } from '../utils/identifier-validator';

@Injectable()
export class RelationshipsService extends BaseService<any> {
  constructor(
    prisma: PrismaService,
    private readonly cacheService: CacheService,
  ) {
    super(prisma, 'cmsRelationship');
  }

  private invalidateCache() {
    this.cacheService.deleteByPrefix('collection_metadata:');
    this.cacheService.deleteByPrefix('collection_metadata_by_id:');
  }

  override async create(data: any, userId?: string) {
    const { sourceCollectionId, targetCollectionId, relationName, relationType } = data;

    // Validate relation name identifier
    validateIdentifier(relationName, 'relationName');

    const source = await this.prisma.client.cmsCollection.findFirst({
      where: { id: sourceCollectionId, deletedAt: null },
    });
    if (!source) {
      throw new NotFoundException(`Source collection with ID ${sourceCollectionId} not found`);
    }
    validateCollectionTableName(source.tableName);

    const target = await this.prisma.client.cmsCollection.findFirst({
      where: { id: targetCollectionId, deletedAt: null },
    });
    if (!target) {
      throw new NotFoundException(`Target collection with ID ${targetCollectionId} not found`);
    }
    validateCollectionTableName(target.tableName);

    // Prevent duplicate relationName within the same source collection
    const duplicateName = await this.prisma.client.cmsRelationship.findFirst({
      where: { sourceCollectionId, relationName, deletedAt: null },
    });
    if (duplicateName) {
      throw new ConflictException(
        `A relationship named "${relationName}" already exists for this collection.`
      );
    }

    // Prevent duplicate FK constraint: same source+target+type combination
    const duplicateRelation = await this.prisma.client.cmsRelationship.findFirst({
      where: { sourceCollectionId, targetCollectionId, relationType, deletedAt: null },
    });
    if (duplicateRelation) {
      throw new ConflictException(
        `A ${relationType} relationship from "${source.name}" to "${target.name}" already exists ` +
        `(as "${duplicateRelation.relationName}"). Duplicate FK constraints are not allowed.`
      );
    }

    try {
      const res = await super.create(data, userId);
      this.invalidateCache();
      return res;
    } catch (err: any) {
      if (err?.code === 'P2002') {
        throw new ConflictException(
          `Relationship "${relationName}" conflicts with an existing entry.`
        );
      }
      throw err;
    }
  }

  override async update(id: string, data: any, expectedVersion: number, userId?: string) {
    const res = await super.update(id, data, expectedVersion, userId);
    this.invalidateCache();
    return res;
  }

  override async remove(id: string, userId?: string) {
    // Load the full relationship with its source and target collection table names
    const rel = await this.prisma.client.cmsRelationship.findFirst({
      where: { id, deletedAt: null },
      include: {
        sourceCollection: true,
        targetCollection: true,
      },
    });

    if (!rel) {
      throw new NotFoundException(`Relationship with ID ${id} not found`);
    }

    const sourceTable = rel.sourceCollection?.tableName;
    const targetTable = rel.targetCollection?.tableName;
    if (sourceTable) validateCollectionTableName(sourceTable);
    if (targetTable) validateCollectionTableName(targetTable);
    const relationName = rel.relationName;
    const relationType = rel.relationType;

    // Only attempt physical DDL if the source table actually exists in PostgreSQL
    if (sourceTable) {
      const tableExistsQuery = `
        SELECT EXISTS (
          SELECT FROM information_schema.tables
          WHERE table_schema = 'public' AND table_name = '${sourceTable}'
        )
      `;
      const tableExistsRes = (await this.prisma.client.$queryRawUnsafe(tableExistsQuery)) as any[];
      const tableExists = tableExistsRes[0]?.exists === true;

      if (tableExists) {
        try {
          if (relationType === 'MANY_TO_ONE' || relationType === 'ONE_TO_ONE') {
            // FK column is on the source table: <relationName>_id
            const fkCol = `${relationName}_id`;
            const constraintName = `fk_${sourceTable}_${relationName}`;

            // Drop the FK constraint first (ignore if already gone)
            await this.prisma.client.$executeRawUnsafe(
              `ALTER TABLE "${sourceTable}" DROP CONSTRAINT IF EXISTS "${constraintName}";`
            );
            // Drop the FK column (ignore if already gone)
            await this.prisma.client.$executeRawUnsafe(
              `ALTER TABLE "${sourceTable}" DROP COLUMN IF EXISTS "${fkCol}";`
            );
          } else if (relationType === 'ONE_TO_MANY' && targetTable) {
            // FK column is on the target table: <sourceTable>_id
            const fkCol = `${sourceTable}_id`;
            const constraintName = `fk_${targetTable}_${sourceTable}`;

            const targetTableExistsQuery = `
              SELECT EXISTS (
                SELECT FROM information_schema.tables
                WHERE table_schema = 'public' AND table_name = '${targetTable}'
              )
            `;
            const targetExistsRes = (await this.prisma.client.$queryRawUnsafe(targetTableExistsQuery)) as any[];
            const targetExists = targetExistsRes[0]?.exists === true;

            if (targetExists) {
              await this.prisma.client.$executeRawUnsafe(
                `ALTER TABLE "${targetTable}" DROP CONSTRAINT IF EXISTS "${constraintName}";`
              );
              await this.prisma.client.$executeRawUnsafe(
                `ALTER TABLE "${targetTable}" DROP COLUMN IF EXISTS "${fkCol}";`
              );
            }
          } else if (relationType === 'MANY_TO_MANY' && targetTable) {
            // Drop the join table
            const joinTable = `_join_${sourceTable}_${targetTable}`;
            await this.prisma.client.$executeRawUnsafe(
              `DROP TABLE IF EXISTS "${joinTable}" CASCADE;`
            );
          }
        } catch (ddlErr: any) {
          console.error(`DDL cleanup for relationship "${relationName}" failed:`, ddlErr.message);
          // Do not block soft-delete even if DDL fails — log and continue
        }
      }
    }

    // Soft-delete the metadata record
    const res = await super.remove(id, userId);
    this.invalidateCache();
    return res;
  }

  override async findAll(params?: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
  }) {
    const { skip, take, where, orderBy } = params || {};
    const [items, total] = await Promise.all([
      this.modelDelegate.findMany({
        skip,
        take,
        where,
        orderBy,
        include: {
          sourceCollection: true,
          targetCollection: true,
        },
      }),
      this.modelDelegate.count({ where }),
    ]);

    return { items, total };
  }
}
