import { Injectable, BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { BaseService } from '../../../shared/base.service';
import { PrismaService } from '../../../shared/prisma.service';
import { CacheService } from '../../../core/cache/cache.service';
import { validateCollectionTableName, validateIdentifier, validateNotReserved } from '../utils/identifier-validator';

@Injectable()
export class FieldsService extends BaseService<any> {
  constructor(
    prisma: PrismaService,
    private readonly cacheService: CacheService,
  ) {
    super(prisma, 'cmsField');
  }

  private invalidateCache() {
    this.cacheService.deleteByPrefix('collection_metadata:');
    this.cacheService.deleteByPrefix('collection_metadata_by_id:');
  }

  private prepareFieldData(data: any, current?: any) {
    const fieldType = data.fieldType ?? current?.fieldType;
    const isOptionField = fieldType === 'SELECT' || fieldType === 'MULTI_SELECT';
    const rawSettings = data.settings === undefined ? current?.settings : data.settings;
    const settings = rawSettings && typeof rawSettings === 'object' && !Array.isArray(rawSettings)
      ? { ...rawSettings }
      : {};

    if (isOptionField) {
      if (!Array.isArray(settings.options)) {
        throw new BadRequestException(`Field type "${fieldType}" requires a settings.options array.`);
      }

      const options = [...new Set(settings.options.map((option: unknown) => String(option).trim()).filter(Boolean))];
      if (options.length === 0) {
        throw new BadRequestException(`Field type "${fieldType}" requires at least one enum option.`);
      }

      return { ...data, settings: { ...settings, options } };
    }

    if (Object.prototype.hasOwnProperty.call(settings, 'options')) {
      delete settings.options;
      return { ...data, settings: Object.keys(settings).length > 0 ? settings : null };
    }

    return data;
  }

  async findByCollectionId(collectionId: string) {
    return this.prisma.client.cmsField.findMany({
      where: { collectionId, deletedAt: null },
      include: {
        validations: {
          where: { deletedAt: null },
        },
      },
    });
  }

  async createField(collectionId: string, data: any, userId?: string) {
    const collection = await this.prisma.client.cmsCollection.findFirst({
      where: { id: collectionId, deletedAt: null },
    });
    if (!collection) {
      throw new NotFoundException(`Collection with ID ${collectionId} not found`);
    }
    validateCollectionTableName(collection.tableName);

    const { fieldName } = data;

    // Validate identifier format and reserved names
    validateIdentifier(fieldName, 'fieldName');
    validateNotReserved(fieldName, 'fieldName');

    const existingField = await this.prisma.client.cmsField.findFirst({
      where: { collectionId, fieldName, deletedAt: null },
    });
    if (existingField) {
      throw new ConflictException(`Field name "${fieldName}" already exists in this collection.`);
    }

    try {
      const preparedData = this.prepareFieldData(data);
      const res = await this.create({ ...preparedData, collectionId }, userId);
      this.invalidateCache();
      return res;
    } catch (err: any) {
      if (err?.code === 'P2002') {
        throw new ConflictException(
          `Field "${fieldName}" conflicts with an existing entry. ` +
          `If a previously deleted field had this name, please choose a different name.`
        );
      }
      throw err;
    }
  }

  override async update(id: string, data: any, expectedVersion: number, userId?: string) {
    const current = await this.findOne(id);
    const { fieldName } = data;

    if (fieldName && fieldName !== current.fieldName) {
      validateIdentifier(fieldName, 'fieldName');
      validateNotReserved(fieldName, 'fieldName');

      const existingField = await this.prisma.client.cmsField.findFirst({
        where: {
          collectionId: current.collectionId,
          fieldName,
          id: { not: id },
          deletedAt: null,
        },
      });
      if (existingField) {
        throw new ConflictException(`Field name "${fieldName}" already exists in this collection.`);
      }
    }

    try {
      const preparedData = this.prepareFieldData(data, current);
      const res = await super.update(id, preparedData, expectedVersion, userId);
      this.invalidateCache();
      return res;
    } catch (err: any) {
      if (err?.code === 'P2002') {
        throw new ConflictException(`Field "${fieldName}" conflicts with an existing entry.`);
      }
      throw err;
    }
  }

  override async remove(id: string, userId?: string, hardDelete?: boolean) {
    if (hardDelete) {
      const field = await this.prisma.client.cmsField.findFirst({
        where: { id },
        include: { collection: true },
      });
      if (!field) {
        throw new NotFoundException(`Field with ID ${id} not found`);
      }

      const tableName = field.collection.tableName;
      validateCollectionTableName(tableName);
      const fieldName = field.fieldName;

      // Drop the column from the physical database table (if it exists)
      const checkTableQuery = `SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = $1)`;
      const resTableExists = (await this.prisma.client.$queryRawUnsafe(checkTableQuery, tableName)) as any[];
      const tableExists = resTableExists[0]?.exists === true;

      if (tableExists) {
        const checkColQuery = `
          SELECT EXISTS (
            SELECT FROM information_schema.columns 
            WHERE table_schema = 'public' AND table_name = $1 AND column_name = $2
          )
        `;
        const resColExists = (await this.prisma.client.$queryRawUnsafe(checkColQuery, tableName, fieldName)) as any[];
        const colExists = resColExists[0]?.exists === true;

        if (colExists) {
          const dropColSql = `ALTER TABLE "${tableName}" DROP COLUMN IF EXISTS "${fieldName}" CASCADE`;
          await this.prisma.client.$executeRawUnsafe(dropColSql);
        }
      }

      // Hard delete the field record (cascading deletes validations in DB automatically)
      const deletedField = await this.prisma.client.cmsField.delete({
        where: { id },
      });

      this.invalidateCache();
      return deletedField;
    } else {
      const field = await this.prisma.client.cmsField.findFirst({
        where: { id },
        include: { collection: true },
      });

      if (field) {
        const tableName = field.collection.tableName;
        validateCollectionTableName(tableName);
        const fieldName = field.fieldName;

        // Drop NOT NULL constraint on the physical column if it exists
        const checkTableQuery = `SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = $1)`;
        const resTableExists = (await this.prisma.client.$queryRawUnsafe(checkTableQuery, tableName)) as any[];
        const tableExists = resTableExists[0]?.exists === true;

        if (tableExists) {
          const checkColQuery = `
            SELECT EXISTS (
              SELECT FROM information_schema.columns 
              WHERE table_schema = 'public' AND table_name = $1 AND column_name = $2
            )
          `;
          const resColExists = (await this.prisma.client.$queryRawUnsafe(checkColQuery, tableName, fieldName)) as any[];
          const colExists = resColExists[0]?.exists === true;

          if (colExists) {
            const dropNotNullSql = `ALTER TABLE "${tableName}" ALTER COLUMN "${fieldName}" DROP NOT NULL`;
            await this.prisma.client.$executeRawUnsafe(dropNotNullSql);
          }
        }
      }

      const res = await super.remove(id, userId);
      this.invalidateCache();
      return res;
    }
  }
}
