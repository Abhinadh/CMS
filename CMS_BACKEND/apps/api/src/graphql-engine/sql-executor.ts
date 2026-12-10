import { Injectable } from '@nestjs/common';
import { PrismaService } from '../shared/prisma.service';
import { BuiltListQuery, BuiltRecordQuery, RawDynamicRow } from './graphql-engine.types';

@Injectable()
export class GraphQLSQLExecutor {
  constructor(private readonly prisma: PrismaService) {}

  async executeList(query: BuiltListQuery): Promise<{ rows: RawDynamicRow[]; total: number }> {
    const [rows, countRows] = await Promise.all([
      this.prisma.client.$queryRawUnsafe(query.itemsSql, ...query.values) as Promise<RawDynamicRow[]>,
      this.prisma.client.$queryRawUnsafe(query.countSql, ...query.countValues) as Promise<Array<{ count: number }>>,
    ]);

    return {
      rows,
      total: Number(countRows[0]?.count || 0),
    };
  }

  async executeRecord(query: BuiltRecordQuery): Promise<RawDynamicRow | null> {
    const rows = await this.prisma.client.$queryRawUnsafe(query.sql, ...query.values) as RawDynamicRow[];
    return rows[0] || null;
  }
}

