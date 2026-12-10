import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, UseInterceptors, ForbiddenException } from '@nestjs/common';
import { UsersService } from './users.service';
import { ResponseService } from '../../shared/response.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuditInterceptor } from '../../common/interceptors/audit.interceptor';
import { AuditAction } from '../../common/decorators/audit-action.decorator';

@Controller('api/users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@UseInterceptors(AuditInterceptor)
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly responseService: ResponseService,
  ) {}

  @Get()
  @RequirePermissions('users.read')
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    const skip = (page - 1) * limit;
    const { items, total } = await this.usersService.findAll({
      skip: +skip,
      take: +limit,
      orderBy: { createdAt: 'desc' },
    });
    return this.responseService.success(items, 'Users retrieved successfully', {
      page: +page,
      limit: +limit,
      total,
    });
  }

  @Get(':id')
  @RequirePermissions('users.read')
  async findOne(@Param('id') id: string) {
    const user = await this.usersService.findOne(id);
    return this.responseService.success(user, 'User retrieved successfully');
  }

  @Post()
  @RequirePermissions('users.create')
  @AuditAction('CREATE_USER')
  async create(
    @Body() body: any,
    @CurrentUser('id') userId: string,
    @CurrentUser() currentUser: any,
  ) {
    const { roleIds, firstName, lastName, email, password, status } = body;
    if (roleIds && !currentUser.permissions?.includes('users.assign_roles')) {
      throw new ForbiddenException('You do not have permission to assign user roles.');
    }
    const userData = { firstName, lastName, email, password, status };
    const user = await this.usersService.create(userData, userId);
    if (roleIds) {
      await this.usersService.syncRoles(user.id, roleIds, userId);
    }
    const result = await this.usersService.findOne(user.id);
    return this.responseService.success(result, 'User created successfully');
  }

  @Put(':id')
  @RequirePermissions('users.update')
  @AuditAction('UPDATE_USER')
  async update(
    @Param('id') id: string,
    @Body() body: any,
    @CurrentUser('id') userId: string,
    @CurrentUser() currentUser: any,
  ) {
    const { roleIds, version, firstName, lastName, email, status } = body;
    if (roleIds && !currentUser.permissions?.includes('users.assign_roles')) {
      throw new ForbiddenException('You do not have permission to assign user roles.');
    }
    const userData = { firstName, lastName, email, status };
    await this.usersService.update(id, userData, +version, userId);
    if (roleIds) {
      await this.usersService.syncRoles(id, roleIds, userId);
    }
    const result = await this.usersService.findOne(id);
    return this.responseService.success(result, 'User updated successfully');
  }

  @Delete(':id')
  @RequirePermissions('users.delete')
  @AuditAction('DELETE_USER')
  async remove(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    const user = await this.usersService.remove(id, userId);
    return this.responseService.success(user, 'User deleted successfully');
  }

  @Post(':id/roles')
  @RequirePermissions('users.assign_roles')
  @AuditAction('SYNC_USER_ROLES')
  async syncRoles(
    @Param('id') id: string,
    @Body() body: { roleIds: string[] },
    @CurrentUser('id') userId: string,
  ) {
    const user = await this.usersService.syncRoles(id, body.roleIds, userId);
    return this.responseService.success(user, 'User roles synchronized successfully');
  }
}
