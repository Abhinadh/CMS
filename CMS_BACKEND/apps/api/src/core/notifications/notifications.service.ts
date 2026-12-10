import { Injectable } from '@nestjs/common';
import { BaseService } from '../../shared/base.service';
import { PrismaService } from '../../shared/prisma.service';

@Injectable()
export class NotificationsService extends BaseService<any> {
  constructor(prisma: PrismaService) {
    super(prisma, 'notification');
  }

  async findByUserId(userId: string) {
    return this.prisma.client.notification.findMany({
      where: { userId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
  }

  async markAsRead(id: string, userId: string) {
    return this.prisma.client.notification.update({
      where: { id, userId },
      data: {
        isRead: true,
        readAt: new Date(),
        updatedBy: userId,
      },
    });
  }

  async sendNotification(userId: string, title: string, message: string, type = 'info', creatorId?: string) {
    return this.prisma.client.notification.create({
      data: {
        userId,
        title,
        message,
        type,
        createdBy: creatorId,
        updatedBy: creatorId,
        version: 1,
      },
    });
  }
}
