import { UseGuards } from '@nestjs/common';
import { Args, Int, Query, Resolver } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { RequirePermissions } from '../common/decorators/require-permissions.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { DynamicGraphQLCollection, DynamicGraphQLRecord } from './graphql.types';
import { GraphQLService } from './graphql.service';

@Resolver(() => DynamicGraphQLRecord)
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class DynamicResolver {
  constructor(private readonly graphqlService: GraphQLService) {}

  @Query(() => DynamicGraphQLCollection, { name: 'dynamicCollection' })
  @RequirePermissions('read:content')
  async dynamicCollection(
    @Args('slug') slug: string,
    @Args('page', { type: () => Int, nullable: true }) page?: number,
    @Args('limit', { type: () => Int, nullable: true }) limit?: number,
    @Args('filter', { type: () => GraphQLJSON, nullable: true }) filter?: Record<string, unknown>,
    @Args('fields', { type: () => [String], nullable: true }) fields?: string[],
  ): Promise<DynamicGraphQLCollection> {
    return this.graphqlService.findMany({ slug, page, limit, filter, fields });
  }

  @Query(() => DynamicGraphQLRecord, { name: 'dynamicRecord', nullable: true })
  @RequirePermissions('read:content')
  async dynamicRecord(
    @Args('slug') slug: string,
    @Args('id') id: string,
    @Args('filter', { type: () => GraphQLJSON, nullable: true }) filter?: Record<string, unknown>,
    @Args('fields', { type: () => [String], nullable: true }) fields?: string[],
  ): Promise<DynamicGraphQLRecord> {
    return this.graphqlService.findOne({ slug, id, filter, fields });
  }
}

