import { Injectable } from '@nestjs/common';

@Injectable()
export class MenuPermissionFilterService {
  /**
   * Filters menu items based on the requesting user's roles and permissions.
   * - If an item has no permissionCode, it is visible to everyone.
   * - If an item has a permissionCode, the user must possess it.
   * - Users with the 'Administrator' role bypass all checks.
   */
  filterItems(items: any[], user: any): any[] {
    if (!user) {
      // No user session: only show items with no permission requirements
      return items.filter((item) => !item.permissionCode);
    }

    // Administrator bypass
    if (user.roles?.includes('Administrator')) {
      return items;
    }

    return items.filter((item) => {
      if (!item.permissionCode) {
        return true;
      }
      return user.permissions?.includes(item.permissionCode);
    });
  }
}
