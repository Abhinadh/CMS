import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { BaseService } from '../../../shared/base.service';
import { PrismaService } from '../../../shared/prisma.service';
import { CacheService } from '../../../core/cache/cache.service';

@Injectable()
export class ValidationsService extends BaseService<any> {
  constructor(
    prisma: PrismaService,
    private readonly cacheService: CacheService,
  ) {
    super(prisma, 'cmsValidation');
  }

  private invalidateCache() {
    this.cacheService.deleteByPrefix('collection_metadata:');
    this.cacheService.deleteByPrefix('collection_metadata_by_id:');
  }

  async findByFieldId(fieldId: string) {
    return this.prisma.client.cmsValidation.findMany({
      where: { fieldId, deletedAt: null },
    });
  }

  async createValidation(fieldId: string, data: any, userId?: string) {
    const field = await this.prisma.client.cmsField.findFirst({
      where: { id: fieldId, deletedAt: null },
    });
    if (!field) {
      throw new NotFoundException(`Field with ID ${fieldId} not found`);
    }

    const { validationType } = data;

    const existing = await this.prisma.client.cmsValidation.findFirst({
      where: { fieldId, validationType, deletedAt: null },
    });
    if (existing) {
      throw new ConflictException(`Validation rule of type "${validationType}" already exists for this field.`);
    }

    const res = await this.create({
      ...data,
      fieldId,
    }, userId);
    this.invalidateCache();
    return res;
  }

  override async update(id: string, data: any, expectedVersion: number, userId?: string) {
    const res = await super.update(id, data, expectedVersion, userId);
    this.invalidateCache();
    return res;
  }

  override async remove(id: string, userId?: string) {
    const res = await super.remove(id, userId);
    this.invalidateCache();
    return res;
  }
}
