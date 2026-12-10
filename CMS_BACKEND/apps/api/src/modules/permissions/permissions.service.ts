import { Injectable } from '@nestjs/common';
import { BaseService } from '../../shared/base.service';
import { PrismaService } from '../../shared/prisma.service';

@Injectable()
export class PermissionsService extends BaseService<any> {
  constructor(prisma: PrismaService) {
    super(prisma, 'permission');
  }
}
