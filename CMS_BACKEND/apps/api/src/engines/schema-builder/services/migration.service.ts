import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma.service';

@Injectable()
export class MigrationService {
  constructor(private readonly prisma: PrismaService) {}

  async logMigration(collectionId: string, sql: string, status: 'SUCCESS' | 'FAILED', userId?: string) {
    return this.prisma.client.cmsSchemaMigration.create({
      data: {
        collectionId,
        sql,
        status,
        executedBy: userId,
      },
    });
  }

  async getMigrationsByCollection(collectionId: string) {
    return this.prisma.client.cmsSchemaMigration.findMany({
      where: { collectionId },
      orderBy: { executedAt: 'desc' },
    });
  }
}
