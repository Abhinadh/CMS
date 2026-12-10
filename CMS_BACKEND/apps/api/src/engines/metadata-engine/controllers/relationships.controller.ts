import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, UseInterceptors } from '@nestjs/common';
import { RelationshipsService } from '../services/relationships.service';
import { ResponseService } from '../../../shared/response.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { AuditInterceptor } from '../../../common/interceptors/audit.interceptor';
import { AuditAction } from '../../../common/decorators/audit-action.decorator';
import { CreateRelationshipDto } from '../dto/relationships.dto';

@Controller('api/metadata/relationships')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@UseInterceptors(AuditInterceptor)
export class RelationshipsController {
  constructor(
    private readonly relationshipsService: RelationshipsService,
    private readonly responseService: ResponseService,
  ) {}

  @Post()
  @RequirePermissions('relationships.create')
  @AuditAction('CREATE_RELATIONSHIP')
  async create(
    @Body() body: CreateRelationshipDto,
    @CurrentUser('id') userId: string,
  ) {
    const rel = await this.relationshipsService.create(body, userId);
    return this.responseService.success(rel, 'Relationship created successfully');
  }

  @Get()
  @RequirePermissions('relationships.read')
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 50,
  ) {
    const skip = (page - 1) * limit;
    const { items, total } = await this.relationshipsService.findAll({
      skip: +skip,
      take: +limit,
      orderBy: { createdAt: 'desc' },
    });
    return this.responseService.success(items, 'Relationships retrieved successfully', {
      page: +page,
      limit: +limit,
      total,
    });
  }

  @Delete(':id')
  @RequirePermissions('relationships.delete')
  @AuditAction('DELETE_RELATIONSHIP')
  async remove(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    const rel = await this.relationshipsService.remove(id, userId);
    return this.responseService.success(rel, 'Relationship deleted successfully');
  }
}
