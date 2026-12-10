import { Controller, Get, Patch, Param, UseGuards } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { ResponseService } from '../../shared/response.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('api/notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(
    private readonly notificationsService: NotificationsService,
    private readonly responseService: ResponseService,
  ) {}

  @Get()
  async getMyNotifications(@CurrentUser('id') userId: string) {
    const list = await this.notificationsService.findByUserId(userId);
    return this.responseService.success(list, 'Notifications retrieved successfully');
  }

  @Patch(':id/read')
  async markAsRead(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    const notif = await this.notificationsService.markAsRead(id, userId);
    return this.responseService.success(notif, 'Notification marked as read');
  }
}
