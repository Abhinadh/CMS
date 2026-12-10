import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuditService } from './audit.service';
import { ResponseService } from '../../shared/response.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

@Controller('api/audit-logs')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AuditController {
  constructor(
    private readonly auditService: AuditService,
    private readonly responseService: ResponseService,
  ) {}

  @Get()
  @RequirePermissions('audit.read')
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('entityName') entityName?: string,
  ) {
    const skip = (page - 1) * limit;
    const where = entityName ? { entityName } : {};

    const { items, total } = await this.auditService.findAll({
      skip: +skip,
      take: +limit,
      where,
      orderBy: { createdAt: 'desc' },
    });

    return this.responseService.success(items, 'Audit logs retrieved successfully', {
      page: +page,
      limit: +limit,
      total,
    });
  }
}
