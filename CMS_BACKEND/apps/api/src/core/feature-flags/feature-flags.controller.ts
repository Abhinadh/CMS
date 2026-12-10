import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, UseInterceptors } from '@nestjs/common';
import { FeatureFlagsService } from './feature-flags.service';
import { ResponseService } from '../../shared/response.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuditInterceptor } from '../../common/interceptors/audit.interceptor';
import { AuditAction } from '../../common/decorators/audit-action.decorator';

@Controller('api/feature-flags')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@UseInterceptors(AuditInterceptor)
export class FeatureFlagsController {
  constructor(
    private readonly flagsService: FeatureFlagsService,
    private readonly responseService: ResponseService,
  ) {}

  @Get()
  @RequirePermissions('featureflags.read')
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 50,
  ) {
    const skip = (page - 1) * limit;
    const { items, total } = await this.flagsService.findAll({
      skip: +skip,
      take: +limit,
      orderBy: { key: 'asc' },
    });
    return this.responseService.success(items, 'Feature flags retrieved successfully', {
      page: +page,
      limit: +limit,
      total,
    });
  }

  @Get(':key/enabled')
  async checkEnabled(@Param('key') key: string) {
    const enabled = await this.flagsService.isEnabled(key);
    return this.responseService.success({ key, enabled }, `Feature flag status retrieved`);
  }

  @Post()
  @RequirePermissions('featureflags.create')
  @AuditAction('CREATE_FEATURE_FLAG')
  async create(
    @Body() body: any,
    @CurrentUser('id') userId: string,
  ) {
    const flag = await this.flagsService.create(body, userId);
    return this.responseService.success(flag, 'Feature flag created successfully');
  }

  @Put(':id')
  @RequirePermissions('featureflags.update')
  @AuditAction('UPDATE_FEATURE_FLAG')
  async update(
    @Param('id') id: string,
    @Body() body: { isEnabled?: boolean; description?: string; rules?: string; version: number },
    @CurrentUser('id') userId: string,
  ) {
    const { version, ...data } = body;
    const flag = await this.flagsService.update(id, data, +version, userId);
    return this.responseService.success(flag, 'Feature flag updated successfully');
  }

  @Delete(':id')
  @RequirePermissions('featureflags.delete')
  @AuditAction('DELETE_FEATURE_FLAG')
  async remove(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    const flag = await this.flagsService.remove(id, userId);
    return this.responseService.success(flag, 'Feature flag deleted successfully');
  }
}
