import { Injectable, NotFoundException } from '@nestjs/common';
import { BaseService } from '../../shared/base.service';
import { PrismaService } from '../../shared/prisma.service';

@Injectable()
export class SettingsService extends BaseService<any> {
  constructor(prisma: PrismaService) {
    super(prisma, 'cmsSetting');
  }

  async findAllModules() {
    return this.prisma.client.cmsModule.findMany({
      include: {
        settings: true,
        navigation: true,
      },
    });
  }

  async findModuleBySlug(slug: string) {
    const mod = await this.prisma.client.cmsModule.findUnique({
      where: { slug },
      include: {
        settings: true,
        navigation: true,
      },
    });
    if (!mod) {
      throw new NotFoundException(`CMS Module ${slug} not found`);
    }
    return mod;
  }

  async updateModuleStatus(id: string, status: 'ACTIVE' | 'INACTIVE', userId?: string) {
    return this.prisma.client.cmsModule.update({
      where: { id },
      data: {
        status,
        updatedBy: userId,
        version: { increment: 1 },
      },
    });
  }

  async createModule(data: any, userId?: string) {
    return this.prisma.client.cmsModule.create({
      data: {
        ...data,
        createdBy: userId,
        updatedBy: userId,
        version: 1,
      },
    });
  }
}
