import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, UseInterceptors } from '@nestjs/common';
import { RolesService } from './roles.service';
import { ResponseService } from '../../shared/response.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuditInterceptor } from '../../common/interceptors/audit.interceptor';
import { AuditAction } from '../../common/decorators/audit-action.decorator';

@Controller('api/roles')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@UseInterceptors(AuditInterceptor)
export class RolesController {
  constructor(
    private readonly rolesService: RolesService,
    private readonly responseService: ResponseService,
  ) {}

  @Get()
  @RequirePermissions('roles.read')
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    const skip = (page - 1) * limit;
    const { items, total } = await this.rolesService.findAll({
      skip: +skip,
      take: +limit,
      orderBy: { name: 'asc' },
    });
    return this.responseService.success(items, 'Roles retrieved successfully', {
      page: +page,
      limit: +limit,
      total,
    });
  }

  @Get(':id')
  @RequirePermissions('roles.read')
  async findOne(@Param('id') id: string) {
    const role = await this.rolesService.findOne(id);
    return this.responseService.success(role, 'Role retrieved successfully');
  }

  @Post()
  @RequirePermissions('roles.create')
  @AuditAction('CREATE_ROLE')
  async create(
    @Body() body: { name: string; description?: string; permissionIds?: string[] },
    @CurrentUser('id') userId: string,
  ) {
    const { name, description, permissionIds } = body;
    const role = await this.rolesService.create({ name, description }, userId);
    if (permissionIds) {
      await this.rolesService.syncPermissions(role.id, permissionIds, userId);
    }
    const result = await this.rolesService.findOne(role.id);
    return this.responseService.success(result, 'Role created successfully');
  }

  @Put(':id')
  @RequirePermissions('roles.update')
  @AuditAction('UPDATE_ROLE')
  async update(
    @Param('id') id: string,
    @Body() body: { name: string; description?: string; permissionIds?: string[]; version: number },
    @CurrentUser('id') userId: string,
  ) {
    const { name, description, permissionIds, version } = body;
    const role = await this.rolesService.update(id, { name, description }, version, userId);
    if (permissionIds) {
      await this.rolesService.syncPermissions(id, permissionIds, userId);
    }
    const result = await this.rolesService.findOne(id);
    return this.responseService.success(result, 'Role updated successfully');
  }

  @Delete(':id')
  @RequirePermissions('roles.delete')
  @AuditAction('DELETE_ROLE')
  async remove(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    const role = await this.rolesService.remove(id, userId);
    return this.responseService.success(role, 'Role deleted successfully');
  }

  @Post(':id/permissions')
  @RequirePermissions('roles.update')
  @AuditAction('SYNC_ROLE_PERMISSIONS')
  async syncPermissions(
    @Param('id') id: string,
    @Body() body: { permissionIds: string[] },
    @CurrentUser('id') userId: string,
  ) {
    const role = await this.rolesService.syncPermissions(id, body.permissionIds, userId);
    return this.responseService.success(role, 'Role permissions synchronized successfully');
  }
}
