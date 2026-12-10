import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { FormsService } from '../services/forms.service';
import { ResponseService } from '../../../shared/response.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CreateFormDto } from '../dto/create-form.dto';
import { UpdateFormDto } from '../dto/update-form.dto';

@Controller('api/forms')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class FormsController {
  constructor(
    private readonly formsService: FormsService,
    private readonly responseService: ResponseService,
  ) {}

  @Post()
  @RequirePermissions('forms.create')
  async create(@Body() body: CreateFormDto, @CurrentUser('id') userId: string) {
    const form = await this.formsService.create(body, userId);
    return this.responseService.success(form, 'Form created successfully');
  }

  @Get()
  @RequirePermissions('read:forms')
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    const skip = (page - 1) * limit;
    const { items, total } = await this.formsService.findAll({
      skip: +skip,
      take: +limit,
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    return this.responseService.success(items, 'Forms retrieved successfully', {
      page: +page,
      limit: +limit,
      total,
    });
  }

  @Get('slug/:slug')
  @RequirePermissions('read:forms')
  async findBySlug(@Param('slug') slug: string) {
    const form = await this.formsService.findBySlug(slug);
    return this.responseService.success(form, 'Form retrieved successfully');
  }

  @Get(':id')
  @RequirePermissions('read:forms')
  async findOne(@Param('id') id: string) {
    const form = await this.formsService.findOne(id);
    return this.responseService.success(form, 'Form retrieved successfully');
  }

  @Put(':id')
  @RequirePermissions('forms.update')
  async update(
    @Param('id') id: string,
    @Body() body: UpdateFormDto,
    @CurrentUser('id') userId: string,
  ) {
    const { version, ...data } = body;
    const form = await this.formsService.update(id, data, version, userId);
    return this.responseService.success(form, 'Form updated successfully');
  }

  @Delete(':id')
  @RequirePermissions('forms.delete')
  async remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    const form = await this.formsService.remove(id, userId);
    return this.responseService.success(form, 'Form deleted successfully');
  }
}
