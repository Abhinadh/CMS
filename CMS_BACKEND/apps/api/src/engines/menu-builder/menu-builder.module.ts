import { Module } from '@nestjs/common';
import { MenusController } from './controllers/menus.controller';
import { MenuItemsController } from './controllers/menu-items.controller';
import { MenusService } from './services/menus.service';
import { MenuItemsService } from './services/menu-items.service';
import { MenuPermissionFilterService } from './services/menu-permission-filter.service';
import { MenuTreeService } from './services/menu-tree.service';

@Module({
  controllers: [
    MenusController,
    MenuItemsController,
  ],
  providers: [
    MenusService,
    MenuItemsService,
    MenuPermissionFilterService,
    MenuTreeService,
  ],
  exports: [
    MenusService,
    MenuItemsService,
    MenuPermissionFilterService,
    MenuTreeService,
  ],
})
export class MenuBuilderModule {}
