import { Injectable, NotFoundException } from '@nestjs/common';
import { CacheService } from '../core/cache/cache.service';
import { PrismaService } from '../shared/prisma.service';
import { DynamicCollectionMetadata } from './graphql-engine.types';

@Injectable()
export class GraphQLMetadataService {
  private readonly ttl = 5 * 60 * 1000;

  constructor(
    private readonly prisma: PrismaService,
    private readonly cacheService: CacheService,
  ) {}

  async getCollection(slug: string): Promise<DynamicCollectionMetadata> {
    const cacheKey = `graphql_engine_collection:${slug}`;

    return this.cacheService.getOrSet(cacheKey, async () => {
      const collection = await this.prisma.client.cmsCollection.findFirst({
        where: { slug, deletedAt: null },
        include: {
          fields: {
            where: { deletedAt: null },
          },
          sourceRelationships: {
            where: { deletedAt: null },
            include: {
              targetCollection: {
                include: {
                  fields: {
                    where: { deletedAt: null },
                  },
                },
              },
            },
          },
          targetRelationships: {
            where: { deletedAt: null },
            include: {
              sourceCollection: {
                include: {
                  fields: {
                    where: { deletedAt: null },
                  },
                },
              },
            },
          },
        },
      });

      if (!collection) {
        throw new NotFoundException(`Collection metadata not found for slug: ${slug}`);
      }

      return collection as DynamicCollectionMetadata;
    }, this.ttl);
  }
}

