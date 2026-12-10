import { Injectable, NotFoundException } from '@nestjs/common';
import { BaseService } from '../../shared/base.service';
import { PrismaService } from '../../shared/prisma.service';

@Injectable()
export class ThemesService extends BaseService<any> {
  constructor(prisma: PrismaService) {
    super(prisma, 'uiTheme');
  }

  async findPublished() {
    const theme = await this.prisma.client.uiTheme.findFirst({
      where: { isPublished: true, deletedAt: null },
    });
    return theme;
  }

  async publish(id: string, userId?: string) {
    const theme = await this.prisma.client.uiTheme.findUnique({
      where: { id },
    });
    if (!theme) {
      throw new NotFoundException(`Theme with ID ${id} not found`);
    }

    // Set all other themes to not published
    await this.prisma.client.uiTheme.updateMany({
      where: { isPublished: true },
      data: { isPublished: false, updatedBy: userId },
    });

    // Publish this theme
    return this.prisma.client.uiTheme.update({
      where: { id },
      data: { isPublished: true, updatedBy: userId, version: { increment: 1 } },
    });
  }

  async upsertActive(data: any, userId?: string) {
    const activeName = "Active System Theme";
    const existing = await this.prisma.client.uiTheme.findFirst({
      where: { name: activeName, deletedAt: null },
    });

    if (existing) {
      return this.prisma.client.uiTheme.update({
        where: { id: existing.id },
        data: {
          primaryColor: data.primaryColor,
          radius: data.radius,
          borderWidth: data.borderWidth,
          fontFamily: data.fontFamily,
          shadowPreset: data.shadowPreset,
          transitionSpeed: data.transitionSpeed,
          config: data.config,
          isPublished: true,
          updatedBy: userId,
          version: { increment: 1 },
        },
      });
    } else {
      await this.prisma.client.uiTheme.updateMany({
        where: { isPublished: true },
        data: { isPublished: false, updatedBy: userId },
      });

      return this.prisma.client.uiTheme.create({
        data: {
          name: activeName,
          primaryColor: data.primaryColor,
          radius: data.radius,
          borderWidth: data.borderWidth,
          fontFamily: data.fontFamily,
          shadowPreset: data.shadowPreset,
          transitionSpeed: data.transitionSpeed,
          config: data.config,
          isPublished: true,
          createdBy: userId,
          updatedBy: userId,
          version: 1,
        },
      });
    }
  }
}
