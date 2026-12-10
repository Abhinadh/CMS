import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { RequirePermissions } from '../common/decorators/require-permissions.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { GraphQLService } from './graphql.service';

@Controller('api/graphql-engine')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class GraphQLEngineController {
  constructor(private readonly graphqlService: GraphQLService) {}

  @Get(':slug')
  @RequirePermissions('read:content')
  async findMany(@Param('slug') slug: string, @Query() query: Record<string, unknown>) {
    const { page, limit, fields, ...filter } = query;
    return this.graphqlService.findMany({
      slug,
      page: this.toNumber(page),
      limit: this.toNumber(limit),
      filter,
      fields: this.parseFields(fields),
    });
  }

  @Get(':slug/:id')
  @RequirePermissions('read:content')
  async findOne(
    @Param('slug') slug: string,
    @Param('id') id: string,
    @Query() query: Record<string, unknown>,
  ) {
    const { fields, ...filter } = query;
    return this.graphqlService.findOne({
      slug,
      id,
      filter,
      fields: this.parseFields(fields),
    });
  }

  private parseFields(value: unknown): string[] {
    if (!value) return [];
    const rawFields = Array.isArray(value) ? value : String(value).split(',');
    return rawFields
      .flatMap((item) => String(item).split(','))
      .map((item) => item.trim())
      .filter(Boolean);
  }

  private toNumber(value: unknown): number | undefined {
    if (value === undefined || value === null || value === '') return undefined;
    const parsed = Number(Array.isArray(value) ? value[0] : value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
}

