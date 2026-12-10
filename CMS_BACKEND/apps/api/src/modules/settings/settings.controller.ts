import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, UseInterceptors } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { ResponseService } from '../../shared/response.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuditInterceptor } from '../../common/interceptors/audit.interceptor';
import { AuditAction } from '../../common/decorators/audit-action.decorator';

@Controller('api/settings')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@UseInterceptors(AuditInterceptor)
export class SettingsController {
  constructor(
    private readonly settingsService: SettingsService,
    private readonly responseService: ResponseService,
  ) {}

  @Get()
  @RequirePermissions('settings.read')
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 50,
  ) {
    const skip = (page - 1) * limit;
    const { items, total } = await this.settingsService.findAll({
      skip: +skip,
      take: +limit,
      orderBy: { key: 'asc' },
    });
    return this.responseService.success(items, 'Settings retrieved successfully', {
      page: +page,
      limit: +limit,
      total,
    });
  }

  @Post()
  @RequirePermissions('settings.create')
  @AuditAction('CREATE_SETTING')
  async create(
    @Body() body: any,
    @CurrentUser('id') userId: string,
  ) {
    const setting = await this.settingsService.create(body, userId);
    return this.responseService.success(setting, 'Setting created successfully');
  }

  @Put(':id')
  @RequirePermissions('settings.update')
  @AuditAction('UPDATE_SETTING')
  async update(
    @Param('id') id: string,
    @Body() body: { value: string; version: number },
    @CurrentUser('id') userId: string,
  ) {
    const setting = await this.settingsService.update(id, { value: body.value }, +body.version, userId);
    return this.responseService.success(setting, 'Setting updated successfully');
  }

  @Get('modules')
  @RequirePermissions('modules.read')
  async findAllModules() {
    const modules = await this.settingsService.findAllModules();
    return this.responseService.success(modules, 'CMS Modules retrieved successfully');
  }

  @Post('modules')
  @RequirePermissions('modules.create')
  @AuditAction('CREATE_CMS_MODULE')
  async createModule(
    @Body() body: any,
    @CurrentUser('id') userId: string,
  ) {
    const mod = await this.settingsService.createModule(body, userId);
    return this.responseService.success(mod, 'CMS Module registered successfully');
  }

  @Put('modules/:id/status')
  @RequirePermissions('modules.update')
  @AuditAction('TOGGLE_CMS_MODULE')
  async updateModuleStatus(
    @Param('id') id: string,
    @Body() body: { status: 'ACTIVE' | 'INACTIVE' },
    @CurrentUser('id') userId: string,
  ) {
    const mod = await this.settingsService.updateModuleStatus(id, body.status, userId);
    return this.responseService.success(mod, 'CMS Module status updated successfully');
  }
}
