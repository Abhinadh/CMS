import { Injectable, ConflictException } from '@nestjs/common';
import { BaseService } from '../../../shared/base.service';
import { PrismaService } from '../../../shared/prisma.service';

@Injectable()
export class MenusService extends BaseService<any> {
  constructor(prisma: PrismaService) {
    super(prisma, 'cmsMenu');
  }

  override async create(data: any, userId?: string) {
    const existing = await this.prisma.client.cmsMenu.findFirst({
      where: { slug: data.slug, deletedAt: null },
    });
    if (existing) {
      throw new ConflictException(`Menu with slug "${data.slug}" already exists.`);
    }
    return super.create(data, userId);
  }

  override async update(id: string, data: any, expectedVersion: number, userId?: string) {
    if (data.slug) {
      const existing = await this.prisma.client.cmsMenu.findFirst({
        where: { slug: data.slug, id: { not: id }, deletedAt: null },
      });
      if (existing) {
        throw new ConflictException(`Menu with slug "${data.slug}" already exists.`);
      }
    }
    return super.update(id, data, expectedVersion, userId);
  }
}
