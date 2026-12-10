import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { PermissionsService } from './permissions.service';
import { ResponseService } from '../../shared/response.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

@Controller('api/permissions')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class PermissionsController {
  constructor(
    private readonly permissionsService: PermissionsService,
    private readonly responseService: ResponseService,
  ) {}

  @Get()
  @RequirePermissions('permissions.read')
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 100,
  ) {
    const skip = (page - 1) * limit;
    const { items, total } = await this.permissionsService.findAll({
      skip: +skip,
      take: +limit,
      orderBy: { name: 'asc' },
    });
    return this.responseService.success(items, 'Permissions retrieved successfully', {
      page: +page,
      limit: +limit,
      total,
    });
  }
}
