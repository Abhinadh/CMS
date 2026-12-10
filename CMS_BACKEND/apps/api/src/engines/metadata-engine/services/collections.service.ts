import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { BaseService } from '../../../shared/base.service';
import { PrismaService } from '../../../shared/prisma.service';
import { CacheService } from '../../../core/cache/cache.service';
import { validateCollectionTableName, validateIdentifier } from '../utils/identifier-validator';

@Injectable()
export class CollectionsService extends BaseService<any> {
  constructor(
    prisma: PrismaService,
    private readonly cacheService: CacheService,
  ) {
    super(prisma, 'cmsCollection');
  }

  private invalidateCache() {
    this.cacheService.deleteByPrefix('collection_metadata:');
    this.cacheService.deleteByPrefix('collection_metadata_by_id:');
  }

  private async physicalTableExists(tableName: string): Promise<boolean> {
    const rows = (await this.prisma.client.$queryRawUnsafe(
      'SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = current_schema() AND table_name = $1) AS exists',
      tableName,
    )) as Array<{ exists: boolean }>;
    return rows[0]?.exists === true;
  }

  override async findAll(params?: any) {
    const { skip, take, where, orderBy } = params || {};
    const filter = { ...where, deletedAt: null };
    const [items, total] = await Promise.all([
      this.prisma.client.cmsCollection.findMany({
        skip,
        take,
        where: filter,
        include: {
          fields: { where: { deletedAt: null } },
          sourceRelationships: { where: { deletedAt: null }, include: { targetCollection: true } },
          targetRelationships: { where: { deletedAt: null }, include: { sourceCollection: true } },
          indexes: { where: { deletedAt: null } }
        },
        orderBy: orderBy || { createdAt: 'desc' }
      }),
      this.prisma.client.cmsCollection.count({ where: filter })
    ]);
    return { items, total };
  }

  override async create(data: any, userId?: string) {
    const { slug, tableName } = data;

    // Validate identifiers
    validateIdentifier(slug, 'slug');
    validateCollectionTableName(tableName);

    // Check uniqueness (active records only — soft-deleted rows don't block)
    const existingSlug = await this.prisma.client.cmsCollection.findFirst({
      where: { slug, deletedAt: null },
    });
    if (existingSlug) {
      throw new ConflictException(`Collection slug "${slug}" is already in use.`);
    }

    const existingTable = await this.prisma.client.cmsCollection.findFirst({
      where: { tableName, deletedAt: null },
    });
    if (existingTable) {
      throw new ConflictException(`Table name "${tableName}" is already in use.`);
    }
    if (await this.physicalTableExists(tableName)) {
      throw new ConflictException(`Physical table "${tableName}" already exists in the database.`);
    }

    // New collections always start as PENDING — only ACTIVE after schema build succeeds
    const payload = { ...data, status: 'PENDING' };

    try {
      const res = await super.create(payload, userId);
      this.invalidateCache();
      return res;
    } catch (err: any) {
      // Handle Prisma unique constraint violation (P2002) gracefully
      if (err?.code === 'P2002') {
        const field = err.meta?.target?.join(', ') ?? 'field';
        throw new ConflictException(
          `A collection with the same ${field} already exists. ` +
          `If a previously deleted collection had this name, please choose a different identifier.`
        );
      }
      throw err;
    }
  }

  override async update(id: string, data: any, expectedVersion: number, userId?: string) {
    const { slug, tableName } = data;
    const current = await this.findOne(id);
    validateCollectionTableName(tableName ?? current.tableName);

    if (slug) {
      validateIdentifier(slug, 'slug');
      const existingSlug = await this.prisma.client.cmsCollection.findFirst({
        where: { slug, id: { not: id }, deletedAt: null },
      });
      if (existingSlug) {
        throw new ConflictException(`Collection slug "${slug}" is already in use.`);
      }
    }

    if (tableName) {
      const existingTable = await this.prisma.client.cmsCollection.findFirst({
        where: { tableName, id: { not: id }, deletedAt: null },
      });
      if (existingTable) {
        throw new ConflictException(`Table name "${tableName}" is already in use.`);
      }
      if (tableName !== current.tableName && await this.physicalTableExists(tableName)) {
        throw new ConflictException(`Physical table "${tableName}" already exists in the database.`);
      }
    }

    try {
      const res = await super.update(id, data, expectedVersion, userId);
      this.invalidateCache();
      return res;
    } catch (err: any) {
      if (err?.code === 'P2002') {
        const field = err.meta?.target?.join(', ') ?? 'field';
        throw new ConflictException(`A collection with the same ${field} already exists.`);
      }
      throw err;
    }
  }

  override async findOne(id: string) {
    const item = await this.modelDelegate.findUnique({
      where: { id },
      include: {
        fields: {
          where: { deletedAt: null },
          include: { validations: { where: { deletedAt: null } } },
        },
        sourceRelationships: {
          where: { deletedAt: null },
          include: { targetCollection: true },
        },
        targetRelationships: {
          where: { deletedAt: null },
          include: { sourceCollection: true },
        },
        indexes: {
          where: { deletedAt: null },
        },
      },
    });

    if (!item) {
      throw new NotFoundException(`Collection with ID ${id} not found`);
    }
    return item;
  }

  override async remove(id: string, userId?: string) {
    const collection = await this.prisma.client.cmsCollection.findFirst({
      where: { id, deletedAt: null },
      include: {
        sourceRelationships: {
          where: { deletedAt: null },
          include: { targetCollection: true }
        },
        targetRelationships: {
          where: { deletedAt: null },
          include: { sourceCollection: true }
        }
      }
    });

    if (!collection) {
      throw new NotFoundException(`Collection with ID "${id}" not found`);
    }

    validateCollectionTableName(collection.tableName);

    const tablesToDrop: string[] = [collection.tableName];
    const tableDropWarnings: string[] = [];

    const checkManyToMany = (rel: any, isSource: boolean) => {
      if (rel.relationType === 'MANY_TO_MANY') {
        const sourceTable = isSource ? collection.tableName : rel.sourceCollection.tableName;
        const targetTable = isSource ? rel.targetCollection.tableName : collection.tableName;
        validateCollectionTableName(sourceTable);
        validateCollectionTableName(targetTable);
        tablesToDrop.push(`_join_${sourceTable}_${targetTable}`);
      }
    };

    collection.sourceRelationships?.forEach((rel: any) => checkManyToMany(rel, true));
    collection.targetRelationships?.forEach((rel: any) => checkManyToMany(rel, false));

    for (const t of tablesToDrop) {
      const sanitized = t.replace(/[^a-z0-9_]/g, '');
      try {
        await this.prisma.client.$executeRawUnsafe(`DROP TABLE IF EXISTS "${sanitized}" CASCADE;`);
      } catch (err: any) {
        const warning = `Failed to drop physical table "${sanitized}": ${err.message}`;
        console.warn(warning);
        tableDropWarnings.push(warning);
      }
    }

    const result = await this.prisma.client.cmsCollection.delete({
      where: { id },
    });
    this.invalidateCache();

    return {
      ...result,
      _warnings: tableDropWarnings.length > 0 ? tableDropWarnings : undefined,
    };
  }

  async addIndex(collectionId: string, fields: string[], indexType: any, userId?: string) {
    const collection = await this.findOne(collectionId);

    if (!fields || fields.length === 0) {
      throw new BadRequestException('At least one field is required for an index.');
    }

    // Validate each index field name
    for (const fieldName of fields) {
      validateIdentifier(fieldName, 'index field');
    }

    // Confirm every index field actually exists in this collection
    const existingFieldNames = new Set(
      (collection.fields as any[]).map((f: any) => f.fieldName)
    );
    for (const fieldName of fields) {
      if (!existingFieldNames.has(fieldName)) {
        throw new BadRequestException(
          `Index field "${fieldName}" does not exist in this collection. ` +
          `Available fields: ${[...existingFieldNames].join(', ')}.`
        );
      }
    }

    const sortedFields = [...fields].sort();
    const existingIndexes = await this.prisma.client.cmsIndex.findMany({
      where: { collectionId, deletedAt: null },
    });

    for (const idx of existingIndexes) {
      const idxFields = idx.fields as string[];
      if (Array.isArray(idxFields)) {
        const currentSorted = [...idxFields].sort();
        if (JSON.stringify(sortedFields) === JSON.stringify(currentSorted)) {
          throw new ConflictException(
            `An index for fields [${fields.join(', ')}] already exists in this collection.`
          );
        }
      }
    }

    const result = await this.prisma.client.cmsIndex.create({
      data: {
        collectionId,
        fields,
        indexType,
        createdBy: userId,
        updatedBy: userId,
        version: 1,
      },
    });
    this.invalidateCache();
    return result;
  }

  async findIndexesByCollection(collectionId: string) {
    await this.findOne(collectionId);
    return this.prisma.client.cmsIndex.findMany({
      where: { collectionId, deletedAt: null },
    });
  }

  async removeIndex(id: string, userId?: string) {
    const idx = await this.prisma.client.cmsIndex.findFirst({
      where: { id, deletedAt: null },
    });
    if (!idx) {
      throw new NotFoundException(`Index with ID ${id} not found`);
    }

    return this.prisma.client.cmsIndex.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: 'INACTIVE',
        updatedBy: userId,
        version: { increment: 1 },
      },
    });
  }
}
