import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { MenusService } from '../services/menus.service';
import { MenuTreeService } from '../services/menu-tree.service';
import { ResponseService } from '../../../shared/response.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CreateMenuDto } from '../dto/create-menu.dto';
import { UpdateMenuDto } from '../dto/update-menu.dto';

@Controller('api/menus')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class MenusController {
  constructor(
    private readonly menusService: MenusService,
    private readonly menuTreeService: MenuTreeService,
    private readonly responseService: ResponseService,
  ) {}

  @Post()
  @RequirePermissions('menus.create')
  async create(@Body() body: CreateMenuDto, @CurrentUser('id') userId: string) {
    const menu = await this.menusService.create(body, userId);
    return this.responseService.success(menu, 'Menu created successfully');
  }

  @Get()
  @RequirePermissions('menus.read')
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    const skip = (page - 1) * limit;
    const { items, total } = await this.menusService.findAll({
      skip: +skip,
      take: +limit,
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    return this.responseService.success(items, 'Menus retrieved successfully', {
      page: +page,
      limit: +limit,
      total,
    });
  }

  @Get(':id')
  @RequirePermissions('menus.read')
  async findOne(@Param('id') id: string) {
    const menu = await this.menusService.findOne(id);
    return this.responseService.success(menu, 'Menu retrieved successfully');
  }

  @Put(':id')
  @RequirePermissions('menus.update')
  async update(
    @Param('id') id: string,
    @Body() body: UpdateMenuDto,
    @CurrentUser('id') userId: string,
  ) {
    const { version, ...data } = body;
    const menu = await this.menusService.update(id, data, version, userId);
    return this.responseService.success(menu, 'Menu updated successfully');
  }

  @Delete(':id')
  @RequirePermissions('menus.delete')
  async remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    const menu = await this.menusService.remove(id, userId);
    return this.responseService.success(menu, 'Menu deleted successfully');
  }

  @Get(':menuId/tree')
  @RequirePermissions('menus.read')
  async getTree(
    @Param('menuId') menuId: string,
    @CurrentUser() user: any,
  ) {
    const tree = await this.menuTreeService.buildTree(menuId, user);
    return this.responseService.success(tree, 'Menu tree compiled successfully');
  }
}
