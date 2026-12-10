import { Injectable, NotFoundException } from '@nestjs/common';
import { DynamicGraphQLCollection, DynamicGraphQLRecord } from './graphql.types';
import { DynamicQueryArgs, RawDynamicRow } from './graphql-engine.types';
import { GraphQLMetadataService } from './metadata.service';
import { GraphQLSQLBuilder } from './sql-builder';
import { GraphQLSQLExecutor } from './sql-executor';

@Injectable()
export class GraphQLService {
  constructor(
    private readonly metadataService: GraphQLMetadataService,
    private readonly sqlBuilder: GraphQLSQLBuilder,
    private readonly sqlExecutor: GraphQLSQLExecutor,
  ) {}

  async findMany(args: DynamicQueryArgs): Promise<DynamicGraphQLCollection> {
    const collection = await this.metadataService.getCollection(args.slug);
    const query = this.sqlBuilder.buildListQuery(
      collection,
      this.normalizeFilter(args.filter),
      args.fields || [],
      args.page,
      args.limit,
    );
    const { rows, total } = await this.sqlExecutor.executeList(query);

    return {
      items: rows.map((row) => this.toRecord(row)),
      meta: {
        page: query.page,
        limit: query.limit,
        total,
      },
      selectedFields: query.selectedFields,
      includedRelations: query.includedRelations,
    };
  }

  async findOne(args: DynamicQueryArgs & { id: string }): Promise<DynamicGraphQLRecord> {
    const collection = await this.metadataService.getCollection(args.slug);
    const query = this.sqlBuilder.buildRecordQuery(
      collection,
      args.id,
      this.normalizeFilter(args.filter),
      args.fields || [],
    );
    const row = await this.sqlExecutor.executeRecord(query);

    if (!row) {
      throw new NotFoundException(`Record with ID ${args.id} not found in collection "${args.slug}"`);
    }

    return this.toRecord(row);
  }

  private normalizeFilter(filter?: Record<string, unknown> | null): Record<string, unknown> {
    return filter && typeof filter === 'object' ? filter : {};
  }

  private toRecord(row: RawDynamicRow): DynamicGraphQLRecord {
    return {
      id: row.id,
      status: row.status,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      data: row.data || {},
      relations: row.relations || {},
    };
  }
}

