import { Injectable } from '@nestjs/common';
import { BaseService } from '../../shared/base.service';
import { PrismaService } from '../../shared/prisma.service';

@Injectable()
export class SystemService extends BaseService<any> {
  constructor(prisma: PrismaService) {
    super(prisma, 'systemConfiguration');
  }

  override async create(data: any, userId?: string): Promise<any> {
    const { key, value, description } = data;
    
    const existing = await this.prisma.client.systemConfiguration.findFirst({
      where: { key, deletedAt: null }
    });

    if (existing) {
      return this.prisma.client.systemConfiguration.update({
        where: { id: existing.id },
        data: {
          value,
          description,
          updatedBy: userId,
          version: existing.version + 1,
        }
      });
    }

    return this.prisma.client.systemConfiguration.create({
      data: {
        key,
        value,
        description,
        createdBy: userId,
        updatedBy: userId,
        version: 1,
      }
    });
  }

  async getValue(key: string, defaultValue?: string): Promise<string | undefined> {
    const config = await this.prisma.client.systemConfiguration.findUnique({
      where: { key },
    });
    if (!config || config.status !== 'ACTIVE' || config.deletedAt !== null) {
      return defaultValue;
    }
    return config.value;
  }
}
