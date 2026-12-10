import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, UseInterceptors } from '@nestjs/common';
import { NavigationService } from './navigation.service';
import { ResponseService } from '../../shared/response.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuditInterceptor } from '../../common/interceptors/audit.interceptor';
import { AuditAction } from '../../common/decorators/audit-action.decorator';

@Controller('api/navigation')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@UseInterceptors(AuditInterceptor)
export class NavigationController {
  constructor(
    private readonly navigationService: NavigationService,
    private readonly responseService: ResponseService,
  ) {}

  @Get()
  @RequirePermissions('navigation.read')
  async findAll(@Query('tree') tree?: string) {
    if (tree === 'true') {
      const hierarchy = await this.navigationService.findHierarchy();
      return this.responseService.success(hierarchy, 'Navigation tree retrieved successfully');
    }
    const { items } = await this.navigationService.findAll({
      orderBy: { order: 'asc' },
    });
    return this.responseService.success(items, 'Navigation items retrieved successfully');
  }

  @Post()
  @RequirePermissions('navigation.create')
  @AuditAction('CREATE_NAVIGATION')
  async create(
    @Body() body: any,
    @CurrentUser('id') userId: string,
  ) {
    const item = await this.navigationService.create(body, userId);
    return this.responseService.success(item, 'Navigation item created successfully');
  }

  @Put(':id')
  @RequirePermissions('navigation.update')
  @AuditAction('UPDATE_NAVIGATION')
  async update(
    @Param('id') id: string,
    @Body() body: { label?: string; path?: string; icon?: string; parentId?: string; order?: number; moduleId?: string; version: number },
    @CurrentUser('id') userId: string,
  ) {
    const { version, ...data } = body;
    const item = await this.navigationService.update(id, data, +version, userId);
    return this.responseService.success(item, 'Navigation item updated successfully');
  }

  @Delete(':id')
  @RequirePermissions('navigation.delete')
  @AuditAction('DELETE_NAVIGATION')
  async remove(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    const item = await this.navigationService.remove(id, userId);
    return this.responseService.success(item, 'Navigation item deleted successfully');
  }
}
