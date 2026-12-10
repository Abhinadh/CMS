import { Injectable } from '@nestjs/common';
import { BaseService } from '../../shared/base.service';
import { PrismaService } from '../../shared/prisma.service';

@Injectable()
export class NavigationService extends BaseService<any> {
  constructor(prisma: PrismaService) {
    super(prisma, 'cmsNavigation');
  }

  async findHierarchy() {
    const items = await this.prisma.client.cmsNavigation.findMany({
      where: { deletedAt: null },
      orderBy: [
        { order: 'asc' },
        { label: 'asc' },
      ],
      include: {
        module: true,
      },
    });

    const itemMap = new Map<string, any>();
    items.forEach((item: any) => {
      itemMap.set(item.id, { ...item, children: [] });
    });

    const rootItems: any[] = [];
    itemMap.forEach((item) => {
      if (item.parentId && itemMap.has(item.parentId)) {
        itemMap.get(item.parentId).children.push(item);
      } else {
        rootItems.push(item);
      }
    });

    return rootItems;
  }
}
