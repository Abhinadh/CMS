import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, UseInterceptors } from '@nestjs/common';
import { SystemService } from './system.service';
import { ResponseService } from '../../shared/response.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuditInterceptor } from '../../common/interceptors/audit.interceptor';
import { AuditAction } from '../../common/decorators/audit-action.decorator';

@Controller('api/system-configs')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@UseInterceptors(AuditInterceptor)
export class SystemController {
  constructor(
    private readonly systemService: SystemService,
    private readonly responseService: ResponseService,
  ) {}

  @Get()
  @RequirePermissions('system.read')
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 50,
  ) {
    const skip = (page - 1) * limit;
    const { items, total } = await this.systemService.findAll({
      skip: +skip,
      take: +limit,
      orderBy: { key: 'asc' },
    });
    return this.responseService.success(items, 'System configurations retrieved successfully', {
      page: +page,
      limit: +limit,
      total,
    });
  }

  @Post()
  @RequirePermissions('system.create')
  @AuditAction('CREATE_SYSTEM_CONFIG')
  async create(
    @Body() body: any,
    @CurrentUser('id') userId: string,
  ) {
    const config = await this.systemService.create(body, userId);
    return this.responseService.success(config, 'System configuration created successfully');
  }

  @Put(':id')
  @RequirePermissions('system.update')
  @AuditAction('UPDATE_SYSTEM_CONFIG')
  async update(
    @Param('id') id: string,
    @Body() body: { value: string; description?: string; version: number },
    @CurrentUser('id') userId: string,
  ) {
    const { version, ...data } = body;
    const config = await this.systemService.update(id, data, +version, userId);
    return this.responseService.success(config, 'System configuration updated successfully');
  }

  @Delete(':id')
  @RequirePermissions('system.delete')
  @AuditAction('DELETE_SYSTEM_CONFIG')
  async remove(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    const config = await this.systemService.remove(id, userId);
    return this.responseService.success(config, 'System configuration deleted successfully');
  }
}
