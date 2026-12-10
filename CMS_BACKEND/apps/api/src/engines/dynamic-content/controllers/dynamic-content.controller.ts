import { Controller, Get, Post, Put, Patch, Delete, Param, Query, UseGuards, UseInterceptors, Req } from '@nestjs/common';
import { DynamicContentService } from '../services/dynamic-content.service';
import { ResponseService } from '../../../shared/response.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { AuditInterceptor } from '../../../common/interceptors/audit.interceptor';
import { AuditAction } from '../../../common/decorators/audit-action.decorator';

@Controller('api/content')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@UseInterceptors(AuditInterceptor)
export class DynamicContentController {
  constructor(
    private readonly dynamicContentService: DynamicContentService,
    private readonly responseService: ResponseService,
  ) {}

  @Get(':slug')
  @RequirePermissions('read:content')
  async findAll(@Param('slug') slug: string, @Query() query: any) {
    const result = await this.dynamicContentService.findAll(slug, query);
    const meta = result.page !== undefined ? {
      page: result.page,
      limit: result.limit,
      total: result.total,
    } : {
      total: result.total,
    };
    return this.responseService.success(result.items, 'Records retrieved successfully', meta);
  }

  @Get(':slug/:id')
  @RequirePermissions('read:content')
  async findOne(
    @Param('slug') slug: string,
    @Param('id') id: string,
    @Query() query: any,
  ) {
    const item = await this.dynamicContentService.findOne(slug, id, query);
    return this.responseService.success(item);
  }


  @Post(':slug')
  @RequirePermissions('create:content')
  @AuditAction('CREATE_DYNAMIC_RECORD')
  async create(
    @Param('slug') slug: string,
    @Req() req: any,
    @CurrentUser('id') userId: string,
  ) {
    const item = await this.dynamicContentService.create(slug, req.body, userId);
    return this.responseService.success(item, 'Record created successfully');
  }

  @Put(':slug/:id')
  @RequirePermissions('update:content')
  @AuditAction('UPDATE_DYNAMIC_RECORD')
  async update(
    @Param('slug') slug: string,
    @Param('id') id: string,
    @Req() req: any,
    @CurrentUser('id') userId: string,
  ) {
    const item = await this.dynamicContentService.update(slug, id, req.body, userId);
    return this.responseService.success(item, 'Record updated successfully');
  }

  @Patch(':slug/:id')
  @RequirePermissions('update:content')
  @AuditAction('UPDATE_DYNAMIC_RECORD')
  async patch(
    @Param('slug') slug: string,
    @Param('id') id: string,
    @Req() req: any,
    @CurrentUser('id') userId: string,
  ) {
    const item = await this.dynamicContentService.update(slug, id, req.body, userId);
    return this.responseService.success(item, 'Record patched successfully');
  }

  @Delete(':slug/:id')
  @RequirePermissions('delete:content')
  @AuditAction('DELETE_DYNAMIC_RECORD')
  async delete(
    @Param('slug') slug: string,
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    const res = await this.dynamicContentService.delete(slug, id, userId);
    return this.responseService.success(res, 'Record deleted successfully');
  }
}

