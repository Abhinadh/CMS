import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, UseInterceptors } from '@nestjs/common';
import { CollectionsService } from '../services/collections.service';
import { ResponseService } from '../../../shared/response.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { AuditInterceptor } from '../../../common/interceptors/audit.interceptor';
import { AuditAction } from '../../../common/decorators/audit-action.decorator';
import { CreateCollectionDto, UpdateCollectionDto, CreateIndexDto } from '../dto/collections.dto';

@Controller('api/metadata/collections')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@UseInterceptors(AuditInterceptor)
export class CollectionsController {
  constructor(
    private readonly collectionsService: CollectionsService,
    private readonly responseService: ResponseService,
  ) {}

  @Post()
  @RequirePermissions('collections.create')
  @AuditAction('CREATE_COLLECTION')
  async create(
    @Body() body: CreateCollectionDto,
    @CurrentUser('id') userId: string,
  ) {
    const col = await this.collectionsService.create(body, userId);
    return this.responseService.success(col, 'Collection created successfully');
  }

  @Get()
  @RequirePermissions('collections.read')
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    const skip = (page - 1) * limit;
    const { items, total } = await this.collectionsService.findAll({
      skip: +skip,
      take: +limit,
      orderBy: { createdAt: 'desc' },
    });
    return this.responseService.success(items, 'Collections retrieved successfully', {
      page: +page,
      limit: +limit,
      total,
    });
  }

  @Get(':id')
  @RequirePermissions('collections.read')
  async findOne(@Param('id') id: string) {
    const col = await this.collectionsService.findOne(id);
    return this.responseService.success(col, 'Collection retrieved successfully');
  }

  @Put(':id')
  @RequirePermissions('collections.update')
  @AuditAction('UPDATE_COLLECTION')
  async update(
    @Param('id') id: string,
    @Body() body: UpdateCollectionDto,
    @CurrentUser('id') userId: string,
  ) {
    const { version, ...data } = body;
    const col = await this.collectionsService.update(id, data, version, userId);
    return this.responseService.success(col, 'Collection updated successfully');
  }

  @Delete(':id')
  @RequirePermissions('collections.delete')
  @AuditAction('DELETE_COLLECTION')
  async remove(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    const col = await this.collectionsService.remove(id, userId);
    return this.responseService.success(col, 'Collection deleted successfully');
  }

  @Post(':id/indexes')
  @RequirePermissions('collections.update')
  @AuditAction('CREATE_INDEX')
  async addIndex(
    @Param('id') id: string,
    @Body() body: CreateIndexDto,
    @CurrentUser('id') userId: string,
  ) {
    const idx = await this.collectionsService.addIndex(id, body.fields, body.indexType, userId);
    return this.responseService.success(idx, 'Index added successfully');
  }

  @Get(':id/indexes')
  @RequirePermissions('collections.read')
  async findIndexes(@Param('id') id: string) {
    const list = await this.collectionsService.findIndexesByCollection(id);
    return this.responseService.success(list, 'Indexes retrieved successfully');
  }

  @Delete('indexes/:idxId')
  @RequirePermissions('collections.update')
  @AuditAction('DELETE_INDEX')
  async removeIndex(
    @Param('idxId') idxId: string,
    @CurrentUser('id') userId: string,
  ) {
    const idx = await this.collectionsService.removeIndex(idxId, userId);
    return this.responseService.success(idx, 'Index removed successfully');
  }
}
