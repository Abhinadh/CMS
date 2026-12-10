import { Injectable } from '@nestjs/common';
import { BaseService } from '../../shared/base.service';
import { PrismaService } from '../../shared/prisma.service';

@Injectable()
export class FeatureFlagsService extends BaseService<any> {
  constructor(prisma: PrismaService) {
    super(prisma, 'featureFlag');
  }

  async isEnabled(key: string): Promise<boolean> {
    const flag = await this.prisma.client.featureFlag.findUnique({
      where: { key },
    });
    if (!flag || flag.status !== 'ACTIVE' || flag.deletedAt !== null) {
      return false;
    }
    return flag.isEnabled;
  }
}
