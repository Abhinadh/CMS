import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ActivityService } from './activity.service';
import { ResponseService } from '../../shared/response.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('api/activity-logs')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ActivityController {
  constructor(
    private readonly activityService: ActivityService,
    private readonly responseService: ResponseService,
  ) {}

  @Get()
  @RequirePermissions('activity.read')
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('userId') userId?: string,
  ) {
    const skip = (page - 1) * limit;
    const where = userId ? { userId } : {};

    const { items, total } = await this.activityService.findAll({
      skip: +skip,
      take: +limit,
      where,
      orderBy: { createdAt: 'desc' },
    });

    return this.responseService.success(items, 'Activity logs retrieved successfully', {
      page: +page,
      limit: +limit,
      total,
    });
  }

  @Post()
  async create(
    @Body() body: { activity: string; metadata?: any },
    @CurrentUser('id') userId: string,
  ) {
    const log = await this.activityService.logActivity(userId, body.activity, body.metadata);
    return this.responseService.success(log, 'Activity logged successfully');
  }
}
