import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, UseInterceptors } from '@nestjs/common';
import { ThemesService } from './themes.service';
import { ResponseService } from '../../shared/response.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuditInterceptor } from '../../common/interceptors/audit.interceptor';
import { AuditAction } from '../../common/decorators/audit-action.decorator';
import { CreateThemeDto } from './dto/create-theme.dto';
import { UpdateThemeDto } from './dto/update-theme.dto';

@Controller('api/themes')
export class ThemesController {
  constructor(
    private readonly themesService: ThemesService,
    private readonly responseService: ResponseService,
  ) {}

  // 1. PUBLIC: Fetch the currently published theme config
  @Get('published')
  async getPublished() {
    const theme = await this.themesService.findPublished();
    return this.responseService.success(theme, 'Active published theme configuration retrieved successfully');
  }

  // 2. PROTECTED: Get all saved themes list
  @Get()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('settings.read')
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 50,
  ) {
    const skip = (page - 1) * limit;
    const { items, total } = await this.themesService.findAll({
      skip: +skip,
      take: +limit,
      orderBy: { createdAt: 'desc' },
    });
    return this.responseService.success(items, 'Theme profiles list retrieved successfully', {
      page: +page,
      limit: +limit,
      total,
    });
  }

  // 3. PROTECTED: Save active style configurations directly
  @Post('active')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @UseInterceptors(AuditInterceptor)
  @AuditAction('SAVE_ACTIVE_THEME')
  @RequirePermissions('settings.create')
  async saveActive(
    @Body() body: CreateThemeDto,
    @CurrentUser('id') userId: string,
  ) {
    const config = await this.themesService.upsertActive(body, userId);
    return this.responseService.success(config, 'Active theme configurations saved successfully');
  }

  // 4. PROTECTED: Create a new custom theme preset
  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @UseInterceptors(AuditInterceptor)
  @AuditAction('CREATE_THEME_PRESET')
  @RequirePermissions('settings.create')
  async create(
    @Body() body: CreateThemeDto,
    @CurrentUser('id') userId: string,
  ) {
    const config = await this.themesService.create(body, userId);
    return this.responseService.success(config, 'Theme preset created successfully');
  }

  // 5. PROTECTED: Publish a specific theme configuration
  @Post(':id/publish')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @UseInterceptors(AuditInterceptor)
  @AuditAction('PUBLISH_THEME')
  @RequirePermissions('settings.update')
  async publish(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    const theme = await this.themesService.publish(id, userId);
    return this.responseService.success(theme, 'Theme layout published successfully');
  }

  // 6. PROTECTED: Update a specific custom theme preset
  @Put(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @UseInterceptors(AuditInterceptor)
  @AuditAction('UPDATE_THEME')
  @RequirePermissions('settings.update')
  async update(
    @Param('id') id: string,
    @Body() body: UpdateThemeDto & { version: number },
    @CurrentUser('id') userId: string,
  ) {
    const { version, ...data } = body;
    const theme = await this.themesService.update(id, data, +version, userId);
    return this.responseService.success(theme, 'Theme preset details updated successfully');
  }

  // 7. PROTECTED: Delete a theme preset
  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @UseInterceptors(AuditInterceptor)
  @AuditAction('DELETE_THEME')
  @RequirePermissions('settings.delete')
  async remove(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    const theme = await this.themesService.remove(id, userId);
    return this.responseService.success(theme, 'Theme preset deleted successfully');
  }
}
