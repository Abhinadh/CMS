import { Module } from '@nestjs/common';
import { DynamicResolver } from './dynamic.resolver';
import { GraphQLEngineController } from './graphql.controller';
import { GraphQLService } from './graphql.service';
import { GraphQLMetadataService } from './metadata.service';
import { GraphQLSQLBuilder } from './sql-builder';
import { GraphQLSQLExecutor } from './sql-executor';

@Module({
  controllers: [GraphQLEngineController],
  providers: [
    DynamicResolver,
    GraphQLService,
    GraphQLMetadataService,
    GraphQLSQLBuilder,
    GraphQLSQLExecutor,
  ],
  exports: [GraphQLService],
})
export class GraphQLEngineModule {}

