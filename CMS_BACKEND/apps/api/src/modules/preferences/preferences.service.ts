import { Injectable } from '@nestjs/common';
import { BaseService } from '../../shared/base.service';
import { PrismaService } from '../../shared/prisma.service';

@Injectable()
export class PreferencesService extends BaseService<any> {
  constructor(prisma: PrismaService) {
    super(prisma, 'cmsPreference');
  }

  async findByUserId(userId: string) {
    return this.prisma.client.cmsPreference.findMany({
      where: { userId, deletedAt: null },
    });
  }

  async savePreference(userId: string, key: string, value: string, creatorId?: string) {
    const existing = await this.prisma.client.cmsPreference.findFirst({
      where: { userId, key, deletedAt: null },
    });

    if (existing) {
      return this.prisma.client.cmsPreference.update({
        where: { id: existing.id },
        data: {
          value,
          updatedBy: creatorId,
          version: { increment: 1 },
        },
      });
    } else {
      return this.prisma.client.cmsPreference.create({
        data: {
          userId,
          key,
          value,
          createdBy: creatorId,
          updatedBy: creatorId,
          version: 1,
        },
      });
    }
  }
}
