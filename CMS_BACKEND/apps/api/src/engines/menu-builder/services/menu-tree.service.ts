import { Injectable, NotFoundException } from '@nestjs/common';
import { MenuItemsService } from './menu-items.service';
import { MenuPermissionFilterService } from './menu-permission-filter.service';
import { PrismaService } from '../../../shared/prisma.service';

@Injectable()
export class MenuTreeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly menuItemsService: MenuItemsService,
    private readonly permissionFilter: MenuPermissionFilterService,
  ) {}

  async buildTree(menuIdOrSlug: string, user?: any): Promise<any[]> {
    let resolvedMenuId = menuIdOrSlug;

    // Check if input is a valid UUID, otherwise treat it as a slug and resolve it
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(menuIdOrSlug);
    if (!isUuid) {
      const menu = await this.prisma.client.cmsMenu.findFirst({
        where: { slug: menuIdOrSlug, deletedAt: null },
      });
      if (!menu) {
        throw new NotFoundException(`Menu with slug "${menuIdOrSlug}" not found`);
      }
      resolvedMenuId = menu.id;
    }

    const rawItems = await this.menuItemsService.findByMenuId(resolvedMenuId);

    // Filter items based on user session permissions
    const filteredItems = this.permissionFilter.filterItems(rawItems, user);

    // Compile dynamic recursive hierarchy tree
    return this.compileTree(filteredItems, null);
  }

  private compileTree(items: any[], parentId: string | null): any[] {
    return items
      .filter((item) => item.parentId === parentId)
      .map((item) => ({
        id: item.id,
        menuId: item.menuId,
        parentId: item.parentId,
        title: item.title,
        route: item.route,
        icon: item.icon,
        moduleSlug: item.moduleSlug,
        permissionCode: item.permissionCode,
        featureFlag: item.featureFlag,
        sortOrder: item.sortOrder,
        isVisible: item.isVisible,
        isExternal: item.isExternal,
        externalUrl: item.externalUrl,
        status: item.status,
        version: item.version,
        children: this.compileTree(items, item.id),
      }));
  }
}
