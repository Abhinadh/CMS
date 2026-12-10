import { Injectable } from '@nestjs/common';
import { BaseService } from '../../shared/base.service';
import { PrismaService } from '../../shared/prisma.service';

@Injectable()
export class ActivityService extends BaseService<any> {
  constructor(prisma: PrismaService) {
    super(prisma, 'activityLog');
  }

  override async findAll(params?: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
  }) {
    const { skip, take, where, orderBy } = params || {};
    const [items, total] = await Promise.all([
      this.modelDelegate.findMany({
        skip,
        take,
        where,
        orderBy,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      }),
      this.modelDelegate.count({ where }),
    ]);

    return {
      items,
      total,
    };
  }

  async logActivity(userId: string, activity: string, metadata?: any) {
    return this.prisma.client.activityLog.create({
      data: {
        userId,
        activity,
        metadata: metadata ? JSON.stringify(metadata) : null,
        createdBy: userId,
        updatedBy: userId,
        version: 1,
      },
    });
  }
}
