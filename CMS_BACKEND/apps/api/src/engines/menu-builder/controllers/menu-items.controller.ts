import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { MenuItemsService } from '../services/menu-items.service';
import { ResponseService } from '../../../shared/response.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CreateMenuItemDto } from '../dto/create-menu-item.dto';
import { UpdateMenuItemDto } from '../dto/update-menu-item.dto';

@Controller('api')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class MenuItemsController {
  constructor(
    private readonly menuItemsService: MenuItemsService,
    private readonly responseService: ResponseService,
  ) {}

  @Get('menus/:menuId/items')
  @RequirePermissions('menus.read')
  async findByMenuId(@Param('menuId') menuId: string) {
    const items = await this.menuItemsService.findByMenuId(menuId);
    return this.responseService.success(items, 'Menu items retrieved successfully');
  }

  @Post('menus/:menuId/items')
  @RequirePermissions('menus.update')
  async create(
    @Param('menuId') menuId: string,
    @Body() body: CreateMenuItemDto,
    @CurrentUser('id') userId: string,
  ) {
    const item = await this.menuItemsService.createMenuItem(menuId, body, userId);
    return this.responseService.success(item, 'Menu item created successfully');
  }

  @Put('menu-items/:id')
  @RequirePermissions('menus.update')
  async update(
    @Param('id') id: string,
    @Body() body: UpdateMenuItemDto,
    @CurrentUser('id') userId: string,
  ) {
    const { version, ...data } = body;
    const item = await this.menuItemsService.update(id, data, version, userId);
    return this.responseService.success(item, 'Menu item updated successfully');
  }

  @Delete('menu-items/:id')
  @RequirePermissions('menus.update')
  async remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    const item = await this.menuItemsService.remove(id, userId);
    return this.responseService.success(item, 'Menu item deleted successfully');
  }
}
