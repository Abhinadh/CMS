import { Controller, Get, Post, Param, Body, UseGuards, UseInterceptors, BadRequestException } from '@nestjs/common';
import { SchemaBuilderService } from '../services/schema-builder.service';
import { ResponseService } from '../../../shared/response.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { AuditInterceptor } from '../../../common/interceptors/audit.interceptor';
import { AuditAction } from '../../../common/decorators/audit-action.decorator';

@Controller('api/schema-builder/collections')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@UseInterceptors(AuditInterceptor)
export class SchemaBuilderController {
  constructor(
    private readonly schemaBuilderService: SchemaBuilderService,
    private readonly responseService: ResponseService,
  ) {}

  /**
   * Atomic create-and-build endpoint.
   * Creates collection (PENDING), fields, relationships, then builds physical table.
   * Rolls back all metadata if any step fails.
   *
   * POST /api/schema-builder/collections/create-and-build
   */
  @Post('create-and-build')
  @RequirePermissions('schemabuilder.build')
  @AuditAction('CREATE_AND_BUILD_SCHEMA')
  async createAndBuild(
    @Body()
    body: {
      collection: {
        name: string;
        slug: string;
        tableName: string;
        description?: string;
        icon?: string;
      };
      fields?: Array<{
        fieldName: string;
        displayName: string;
        fieldType: string;
        required?: boolean;
        unique?: boolean;
        indexed?: boolean;
      }>;
      relationships?: Array<{
        targetCollectionId: string;
        relationType: string;
        relationName: string;
      }>;
    },
    @CurrentUser('id') userId: string,
  ) {
    const res = await this.schemaBuilderService.createAndBuild(body, userId);
    return this.responseService.success(res, 'Collection and database table created successfully');
  }

  @Post(':collectionId/build')
  @RequirePermissions('schemabuilder.build')
  @AuditAction('BUILD_SCHEMA')
  async build(
    @Param('collectionId') collectionId: string,
    @CurrentUser('id') userId: string,
  ) {
    const res = await this.schemaBuilderService.buildSchema(collectionId, userId);
    return this.responseService.success(res, 'Database table built successfully');
  }

  @Post(':collectionId/rebuild')
  @RequirePermissions('schemabuilder.rebuild')
  @AuditAction('REBUILD_SCHEMA')
  async rebuild(
    @Param('collectionId') collectionId: string,
    @Body('confirmationToken') confirmationToken: string,
    @CurrentUser('id') userId: string,
  ) {
    if (confirmationToken !== 'CONFIRM_REBUILD') {
      throw new BadRequestException('Invalid confirmation token. You must pass CONFIRM_REBUILD to execute this destructive action.');
    }
    const res = await this.schemaBuilderService.rebuildSchema(collectionId, userId);
    return this.responseService.success(res, 'Database table rebuilt successfully');
  }

  @Post(':collectionId/sync')
  @RequirePermissions('schemabuilder.build')
  @AuditAction('SYNC_SCHEMA')
  async sync(
    @Param('collectionId') collectionId: string,
    @CurrentUser('id') userId: string,
  ) {
    const res = await this.schemaBuilderService.syncSchema(collectionId, userId);
    return this.responseService.success(res, 'Database table synchronized successfully');
  }

  @Get(':collectionId/status')
  @RequirePermissions('schemabuilder.read')
  async getStatus(@Param('collectionId') collectionId: string) {
    const res = await this.schemaBuilderService.getSchemaStatus(collectionId);
    return this.responseService.success(res, 'Schema status retrieved successfully');
  }

  @Get(':collectionId/sql-preview')
  @RequirePermissions('schemabuilder.read')
  async getSqlPreview(@Param('collectionId') collectionId: string) {
    const sql = await this.schemaBuilderService.generateSqlPreview(collectionId);
    return this.responseService.success({ sql }, 'SQL preview generated successfully');
  }
}
