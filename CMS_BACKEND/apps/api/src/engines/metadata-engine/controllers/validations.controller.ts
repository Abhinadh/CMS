import { Controller, Get, Post, Delete, Body, Param, UseGuards, UseInterceptors } from '@nestjs/common';
import { ValidationsService } from '../services/validations.service';
import { ResponseService } from '../../../shared/response.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { AuditInterceptor } from '../../../common/interceptors/audit.interceptor';
import { AuditAction } from '../../../common/decorators/audit-action.decorator';
import { CreateValidationDto } from '../dto/validations.dto';

@Controller('api/metadata')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@UseInterceptors(AuditInterceptor)
export class ValidationsController {
  constructor(
    private readonly validationsService: ValidationsService,
    private readonly responseService: ResponseService,
  ) {}

  @Post('fields/:id/validations')
  @RequirePermissions('validations.create')
  @AuditAction('CREATE_VALIDATION')
  async createValidation(
    @Param('id') fieldId: string,
    @Body() body: CreateValidationDto,
    @CurrentUser('id') userId: string,
  ) {
    const val = await this.validationsService.createValidation(fieldId, body, userId);
    return this.responseService.success(val, 'Validation created successfully');
  }

  @Get('fields/:id/validations')
  @RequirePermissions('validations.read')
  async findValidations(@Param('id') fieldId: string) {
    const list = await this.validationsService.findByFieldId(fieldId);
    return this.responseService.success(list, 'Validations retrieved successfully');
  }

  @Delete('validations/:id')
  @RequirePermissions('validations.delete')
  @AuditAction('DELETE_VALIDATION')
  async remove(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    const val = await this.validationsService.remove(id, userId);
    return this.responseService.success(val, 'Validation deleted successfully');
  }
}
