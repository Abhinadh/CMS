import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, UseInterceptors, Query } from '@nestjs/common';
import { FieldsService } from '../services/fields.service';
import { ResponseService } from '../../../shared/response.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { AuditInterceptor } from '../../../common/interceptors/audit.interceptor';
import { AuditAction } from '../../../common/decorators/audit-action.decorator';
import { CreateFieldDto, UpdateFieldDto } from '../dto/fields.dto';

@Controller('api/metadata')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@UseInterceptors(AuditInterceptor)
export class FieldsController {
  constructor(
    private readonly fieldsService: FieldsService,
    private readonly responseService: ResponseService,
  ) {}

  @Post('collections/:id/fields')
  @RequirePermissions('fields.create')
  @AuditAction('CREATE_FIELD')
  async createField(
    @Param('id') collectionId: string,
    @Body() body: CreateFieldDto,
    @CurrentUser('id') userId: string,
  ) {
    const field = await this.fieldsService.createField(collectionId, body, userId);
    return this.responseService.success(field, 'Field created successfully');
  }

  @Get('collections/:id/fields')
  @RequirePermissions('fields.read')
  async findFields(@Param('id') collectionId: string) {
    const list = await this.fieldsService.findByCollectionId(collectionId);
    return this.responseService.success(list, 'Fields retrieved successfully');
  }

  @Put('fields/:id')
  @RequirePermissions('fields.update')
  @AuditAction('UPDATE_FIELD')
  async updateField(
    @Param('id') id: string,
    @Body() body: UpdateFieldDto,
    @CurrentUser('id') userId: string,
  ) {
    const { version, ...data } = body;
    const field = await this.fieldsService.update(id, data, version, userId);
    return this.responseService.success(field, 'Field updated successfully');
  }

  @Delete('fields/:id')
  @RequirePermissions('fields.delete')
  @AuditAction('DELETE_FIELD')
  async removeField(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Query('hardDelete') hardDelete?: string,
  ) {
    const isHardDelete = hardDelete === 'true';
    const field = await this.fieldsService.remove(id, userId, isHardDelete);
    return this.responseService.success(field, isHardDelete ? 'Field and database column deleted successfully' : 'Field deleted successfully');
  }
}
