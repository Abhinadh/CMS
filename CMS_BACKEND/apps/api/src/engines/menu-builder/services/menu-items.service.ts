import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { BaseService } from '../../../shared/base.service';
import { PrismaService } from '../../../shared/prisma.service';

@Injectable()
export class MenuItemsService extends BaseService<any> {
  constructor(prisma: PrismaService) {
    super(prisma, 'cmsMenuItem');
  }

  async findByMenuId(menuId: string) {
    // Check if menu exists
    const menu = await this.prisma.client.cmsMenu.findFirst({
      where: { id: menuId, deletedAt: null },
    });
    if (!menu) {
      throw new NotFoundException(`Menu with ID "${menuId}" not found`);
    }

    return this.prisma.client.cmsMenuItem.findMany({
      where: { menuId, deletedAt: null },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async createMenuItem(menuId: string, data: any, userId?: string) {
    // Check if menu exists
    const menu = await this.prisma.client.cmsMenu.findFirst({
      where: { id: menuId, deletedAt: null },
    });
    if (!menu) {
      throw new NotFoundException(`Menu with ID "${menuId}" not found`);
    }

    const { parentId, route } = data;

    // Validate parent item scope
    if (parentId) {
      await this.validateParentScope(menuId, parentId);
    }

    // Validate route uniqueness within menu
    await this.validateRouteUniqueness(menuId, route);

    const payload = {
      ...data,
      menuId,
    };

    return this.create(payload, userId);
  }

  override async update(id: string, data: any, expectedVersion: number, userId?: string) {
    const current = await this.findOne(id);
    const menuId = current.menuId;
    const { parentId, route } = data;

    // Check scope if parentId changes
    if (parentId && parentId !== current.parentId) {
      await this.validateParentScope(menuId, parentId);
      await this.checkCircularRelationship(id, parentId);
    }

    // Check route uniqueness if route changes
    if (route && route !== current.route) {
      await this.validateRouteUniqueness(menuId, route, id);
    }

    return super.update(id, data, expectedVersion, userId);
  }

  private async validateParentScope(menuId: string, parentId: string): Promise<void> {
    const parent = await this.prisma.client.cmsMenuItem.findFirst({
      where: { id: parentId, deletedAt: null },
    });
    if (!parent) {
      throw new NotFoundException(`Parent menu item with ID "${parentId}" not found.`);
    }
    if (parent.menuId !== menuId) {
      throw new BadRequestException(`Parent menu item must belong to the same menu.`);
    }
  }

  private async validateRouteUniqueness(menuId: string, route: string, id?: string): Promise<void> {
    const duplicate = await this.prisma.client.cmsMenuItem.findFirst({
      where: {
        menuId,
        route,
        deletedAt: null,
        id: id ? { not: id } : undefined,
      },
    });
    if (duplicate) {
      throw new ConflictException(`Route "${route}" already exists in this menu.`);
    }
  }

  private async checkCircularRelationship(id: string, parentId: string): Promise<void> {
    let currentParentId: string | null = parentId;
    while (currentParentId) {
      if (currentParentId === id) {
        throw new ConflictException(`Circular parent-child relationship detected.`);
      }
      const parentRecord: { parentId: string | null } | null = await this.prisma.client.cmsMenuItem.findFirst({
        where: { id: currentParentId, deletedAt: null },
        select: { parentId: true },
      });
      currentParentId = parentRecord?.parentId || null;
    }
  }
}
