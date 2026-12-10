import { Resolver, Query, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { DynamicContentService } from '../services/dynamic-content.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import GraphQLJSON from 'graphql-type-json';

@Resolver()
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class DynamicContentResolver {
  constructor(private readonly dynamicContentService: DynamicContentService) {}

  private filterItemFields(item: any, fields: string[]): any {
    if (!item) return null;
    const filteredItem: any = {};
    fields.forEach((f) => {
      if (!f.includes('.')) {
        if (f in item) {
          filteredItem[f] = item[f];
        }
      } else {
        const parts = f.split('.');
        const parentKey = parts[0];
        const childKey = parts.slice(1).join('.');

        if (parentKey in item && item[parentKey] !== null && typeof item[parentKey] === 'object') {
          if (Array.isArray(item[parentKey])) {
            if (!filteredItem[parentKey]) {
              filteredItem[parentKey] = item[parentKey].map(() => ({}));
            }
            item[parentKey].forEach((childItem: any, idx: number) => {
              if (childKey in childItem) {
                if (!filteredItem[parentKey][idx]) filteredItem[parentKey][idx] = {};
                filteredItem[parentKey][idx][childKey] = childItem[childKey];
              }
            });
          } else {
            if (!filteredItem[parentKey]) {
              filteredItem[parentKey] = {};
            }
            if (childKey in item[parentKey]) {
              filteredItem[parentKey][childKey] = item[parentKey][childKey];
            }
          }
        }
      }
    });
    return filteredItem;
  }

  @Query(() => GraphQLJSON, { name: 'getCollectionContent' })
  @RequirePermissions('read:content')
  async getCollectionContent(
    @Args('slug') slug: string,
    @Args('page', { nullable: true }) page?: number,
    @Args('limit', { nullable: true }) limit?: number,
    @Args('filter', { type: () => GraphQLJSON, nullable: true }) filter?: any,
    @Args('fields', { type: () => [String], nullable: true }) fields?: string[],
  ) {
    const query = { page, limit, ...filter };
    const result = await this.dynamicContentService.findAll(slug, query);
    let items = result.items;

    if (fields && fields.length > 0) {
      items = items.map((item: any) => this.filterItemFields(item, fields));
    }

    return {
      items,
      meta: {
        page: result.page,
        limit: result.limit,
        total: result.total,
      },
    };
  }

  @Query(() => GraphQLJSON, { name: 'getCollectionRecord', nullable: true })
  @RequirePermissions('read:content')
  async getCollectionRecord(
    @Args('slug') slug: string,
    @Args('id') id: string,
    @Args('filter', { type: () => GraphQLJSON, nullable: true }) filter?: any,
    @Args('fields', { type: () => [String], nullable: true }) fields?: string[],
  ) {
    const query = { ...filter };
    const item = await this.dynamicContentService.findOne(slug, id, query);
    if (!item) return { item: null };

    if (fields && fields.length > 0) {
      return { item: this.filterItemFields(item, fields) };
    }

    return { item };
  }
}
