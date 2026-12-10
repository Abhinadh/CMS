import { Injectable, NotFoundException, BadRequestException, InternalServerErrorException, HttpException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma.service';
import { CacheService } from '../../../core/cache/cache.service';
import * as crypto from 'crypto';
import { validateCollectionTableName } from '../../metadata-engine/utils/identifier-validator';
import { buildPopulateSelect } from './populate-query';

type DynamicFieldMetadata = {
  fieldName: string;
  fieldType: string;
  required?: boolean;
  unique?: boolean;
  settings?: { options?: string[] } | null;
  validations?: DynamicValidationMetadata[];
};

type DynamicValidationMetadata = {
  validationType: string;
  validationValue: any;
  message?: string | null;
};

type DynamicRelationshipMetadata = {
  relationName: string;
  relationType: string;
  sourceCollection?: { tableName: string };
};

type WritableColumn = {
  columnName: string;
  field?: DynamicFieldMetadata;
  needsUuid: boolean;
};

type PreparedColumn = WritableColumn & {
  value: any;
};

type QueryableColumn = {
  columnName: string;
  fieldType: string;
  needsUuid: boolean;
};

type FilterOperator =
  | 'exact'
  | 'contains'
  | 'startsWith'
  | 'endsWith'
  | 'in'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'between'
  | 'isNull'
  | 'ne';

@Injectable()
export class DynamicContentService {
  private readonly systemColumns = new Set([
    'id',
    'created_at',
    'updated_at',
    'deleted_at',
    'status',
    'version',
    'created_by',
    'updated_by',
  ]);

  constructor(
    private readonly prisma: PrismaService,
    private readonly cacheService: CacheService,
  ) {}

  private sanitizeIdentifier(name: string): string {
    if (!/^[a-z0-9_]+$/.test(name)) {
      throw new BadRequestException(
        `Identifier "${name}" is invalid. Only lowercase letters, numbers, and underscores are allowed.`,
      );
    }
    return name;
  }

  private quoteIdentifier(name: string): string {
    return `"${this.sanitizeIdentifier(name)}"`;
  }

  private getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }

  private isEmpty(value: any): boolean {
    return value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0);
  }

  private isUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
  }

  private normalizeValue(field: DynamicFieldMetadata | undefined, value: any): any {
    if (value === '') {
      if (!field || ['NUMBER', 'RELATION', 'DATE', 'DATETIME', 'BOOLEAN', 'JSON', 'MULTI_SELECT'].includes(field.fieldType)) {
        return null;
      }
    }

    if (field?.fieldType === 'BOOLEAN' && typeof value === 'string') {
      if (value.toLowerCase() === 'true') return true;
      if (value.toLowerCase() === 'false') return false;
    }

    return value;
  }

  private serializeDatabaseValue(field: DynamicFieldMetadata | undefined, value: any): any {
    if (field && ['JSON', 'MULTI_SELECT'].includes(field.fieldType) && value !== null && typeof value !== 'string') {
      return JSON.stringify(value);
    }
    return value;
  }

  private placeholder(index: number, needsUuid: boolean, fieldType?: string): string {
    if (needsUuid) {
      return `$${index}::uuid`;
    }
    if (fieldType === 'DATE') {
      return `$${index}::date`;
    }
    if (fieldType === 'DATETIME') {
      return `$${index}::timestamptz`;
    }
    if (fieldType === 'JSON' || fieldType === 'MULTI_SELECT') {
      return `$${index}::jsonb`;
    }
    if (fieldType === 'NUMBER') {
      return `$${index}::numeric`;
    }
    return `$${index}`;
  }

  private async getCollection(slug: string) {
    const cacheKey = `collection_metadata:${slug}`;
    const ttl = 5 * 60 * 1000; // 5 minutes cache

    const collection = await this.cacheService.getOrSet(cacheKey, async () => {
      const collection = await this.prisma.client.cmsCollection.findFirst({
        where: { slug, deletedAt: null },
        include: {
          fields: {
            where: { deletedAt: null },
            include: { validations: { where: { deletedAt: null } } },
          },
          sourceRelationships: {
            where: { deletedAt: null },
          },
          targetRelationships: {
            where: { deletedAt: null },
            include: { sourceCollection: true },
          },
        },
      });
      if (!collection) {
        throw new NotFoundException(`Collection metadata not found for slug: ${slug}`);
      }
      return collection;
    }, ttl);
    validateCollectionTableName(collection.tableName);
    return collection;
  }

  private async getCollectionById(id: string) {
    const cacheKey = `collection_metadata_by_id:${id}`;
    const ttl = 5 * 60 * 1000; // 5 minutes cache

    const collection = await this.cacheService.getOrSet(cacheKey, async () => {
      const collection = await this.prisma.client.cmsCollection.findFirst({
        where: { id, deletedAt: null },
        include: {
          fields: {
            where: { deletedAt: null },
            include: { validations: { where: { deletedAt: null } } },
          },
          sourceRelationships: {
            where: { deletedAt: null },
          },
          targetRelationships: {
            where: { deletedAt: null },
            include: { sourceCollection: true },
          },
        },
      });
      if (!collection) {
        throw new NotFoundException(`Collection metadata not found for ID: ${id}`);
      }
      return collection;
    }, ttl);
    validateCollectionTableName(collection.tableName);
    return collection;
  }


  private getWritableColumns(collection: any): Map<string, WritableColumn> {
    const fields = collection.fields as DynamicFieldMetadata[];
    const writableColumns = new Map<string, WritableColumn>();

    for (const field of fields) {
      const columnName = this.sanitizeIdentifier(field.fieldName);
      writableColumns.set(columnName, {
        columnName,
        field,
        needsUuid: field.fieldType === 'RELATION',
      });
    }

    for (const relationship of (collection.sourceRelationships || []) as DynamicRelationshipMetadata[]) {
      if (!['MANY_TO_ONE', 'ONE_TO_ONE'].includes(relationship.relationType)) continue;

      const relationName = this.sanitizeIdentifier(relationship.relationName);
      const columnName = `${relationName}_id`;
      const field = fields.find((item) => item.fieldName === relationName || item.fieldName === columnName);
      const writableColumn = { columnName, field, needsUuid: true };

      writableColumns.set(relationName, writableColumn);
      writableColumns.set(columnName, writableColumn);
    }

    for (const relationship of (collection.targetRelationships || []) as DynamicRelationshipMetadata[]) {
      if (relationship.relationType !== 'ONE_TO_MANY' || !relationship.sourceCollection) continue;

      const sourceTable = this.sanitizeIdentifier(relationship.sourceCollection.tableName);
      const columnName = `${sourceTable}_id`;
      const field = fields.find((item) => item.fieldName === columnName);

      writableColumns.set(columnName, { columnName, field, needsUuid: true });
    }

    return writableColumns;
  }

  private prepareColumns(collection: any, data: any): PreparedColumn[] {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      throw new BadRequestException('Dynamic content payload must be an object.');
    }

    const writableColumns = this.getWritableColumns(collection);
    const columnsByName = new Map<string, PreparedColumn>();

    for (const key of Object.keys(data)) {
      const inputKey = this.sanitizeIdentifier(key);
      if (this.systemColumns.has(inputKey)) continue;

      const writableColumn = writableColumns.get(inputKey);
      if (!writableColumn) {
        throw new BadRequestException(`Field "${key}" is not defined for this collection.`);
      }

      const value = this.normalizeValue(writableColumn.field, data[key]);
      const existing = columnsByName.get(writableColumn.columnName);
      if (existing && existing.value !== value) {
        throw new BadRequestException(`Field "${key}" maps to "${writableColumn.columnName}", which already has a different value.`);
      }

      columnsByName.set(writableColumn.columnName, {
        ...writableColumn,
        value,
      });
    }

    return [...columnsByName.values()];
  }

  private getValidationValue(validation: DynamicValidationMetadata): any {
    const value = validation.validationValue;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return value.value ?? value.limit ?? value.pattern ?? value.min ?? value.max;
    }
    return value;
  }

  private validateBasicValue(field: DynamicFieldMetadata, value: any): void {
    if (this.isEmpty(value)) {
      if (field.required) {
        throw new BadRequestException(`Field "${field.fieldName}" is required.`);
      }
      return;
    }

    if (field.fieldType === 'EMAIL') {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (typeof value !== 'string' || !emailPattern.test(value)) {
        throw new BadRequestException(`Field "${field.fieldName}" must be a valid email address.`);
      }
    }

    if (field.fieldType === 'NUMBER' && Number.isNaN(Number(value))) {
      throw new BadRequestException(`Field "${field.fieldName}" must be a number.`);
    }

    if (field.fieldType === 'RELATION' && (typeof value !== 'string' || !this.isUuid(value))) {
      throw new BadRequestException(`Field "${field.fieldName}" must be a valid UUID.`);
    }

    const options = Array.isArray(field.settings?.options) ? field.settings.options : [];
    if (field.fieldType === 'SELECT' && (typeof value !== 'string' || !options.includes(value))) {
      throw new BadRequestException(`Field "${field.fieldName}" must be one of its configured options.`);
    }

    if (
      field.fieldType === 'MULTI_SELECT' &&
      (!Array.isArray(value) || value.some((item) => typeof item !== 'string' || !options.includes(item)))
    ) {
      throw new BadRequestException(`Field "${field.fieldName}" contains an invalid option.`);
    }
  }

  private validateRule(field: DynamicFieldMetadata, value: any, validation: DynamicValidationMetadata): void {
    const message = validation.message || `Validation ${validation.validationType} failed for "${field.fieldName}".`;
    const ruleValue = this.getValidationValue(validation);

    switch (validation.validationType) {
      case 'REQUIRED':
        if (this.isEmpty(value)) throw new BadRequestException(message);
        break;
      case 'EMAIL': {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!this.isEmpty(value) && (typeof value !== 'string' || !emailPattern.test(value))) {
          throw new BadRequestException(message);
        }
        break;
      }
      case 'MIN':
        if (!this.isEmpty(value) && field.fieldType === 'NUMBER' && Number(value) < Number(ruleValue)) {
          throw new BadRequestException(message);
        }
        if (!this.isEmpty(value) && field.fieldType !== 'NUMBER' && String(value).length < Number(ruleValue)) {
          throw new BadRequestException(message);
        }
        break;
      case 'MAX':
        if (!this.isEmpty(value) && field.fieldType === 'NUMBER' && Number(value) > Number(ruleValue)) {
          throw new BadRequestException(message);
        }
        if (!this.isEmpty(value) && field.fieldType !== 'NUMBER' && String(value).length > Number(ruleValue)) {
          throw new BadRequestException(message);
        }
        break;
      case 'REGEX':
        if (!this.isEmpty(value) && !new RegExp(String(ruleValue)).test(String(value))) {
          throw new BadRequestException(message);
        }
        break;
      default:
        break;
    }
  }

  private async validateUnique(table: string, column: PreparedColumn, existingId?: string): Promise<void> {
    if (this.isEmpty(column.value)) return;

    const field = column.field;
    if (!field) return;

    const hasUniqueValidation = field?.validations?.some((validation) => validation.validationType === 'UNIQUE' && validation.validationValue !== false);
    if (!field?.unique && !hasUniqueValidation) return;

    const tableIdentifier = this.quoteIdentifier(table);
    const columnIdentifier = this.quoteIdentifier(column.columnName);
    const values = existingId ? [column.value, existingId] : [column.value];
    const sql = existingId
      ? `SELECT id FROM ${tableIdentifier} WHERE ${columnIdentifier} = $1 AND id <> $2::uuid AND deleted_at IS NULL LIMIT 1`
      : `SELECT id FROM ${tableIdentifier} WHERE ${columnIdentifier} = $1 AND deleted_at IS NULL LIMIT 1`;

    const matches = (await this.prisma.client.$queryRawUnsafe(sql, ...values)) as Array<{ id: string }>;
    if (matches.length > 0) {
      throw new BadRequestException(`Field "${field.fieldName}" must be unique.`);
    }
  }

  private async validateColumns(table: string, columns: PreparedColumn[], existingId?: string): Promise<void> {
    const promises: Promise<void>[] = [];
    
    for (const column of columns) {
      if (column.needsUuid && !this.isEmpty(column.value) && (typeof column.value !== 'string' || !this.isUuid(column.value))) {
        throw new BadRequestException(`Field "${column.columnName}" must be a valid UUID.`);
      }

      if (!column.field) continue;

      this.validateBasicValue(column.field, column.value);
      for (const validation of column.field.validations || []) {
        this.validateRule(column.field, column.value, validation);
      }
      promises.push(this.validateUnique(table, column, existingId));
    }
    
    await Promise.all(promises);
  }

  private validateRequiredFields(fields: DynamicFieldMetadata[], columns: PreparedColumn[]): void {
    for (const field of fields) {
      if (!field.required) continue;
      if (this.systemColumns.has(field.fieldName)) continue;

      const matchingColumn = columns.find((column) => column.field?.fieldName === field.fieldName);
      if (!matchingColumn || this.isEmpty(matchingColumn.value)) {
        throw new BadRequestException(`Field "${field.fieldName}" is required.`);
      }
    }
  }

  private firstQueryValue(value: any): any {
    return Array.isArray(value) ? value[0] : value;
  }

  private getSystemColumnMetadata(columnName: string): QueryableColumn | null {
    if (['id', 'created_by', 'updated_by'].includes(columnName)) {
      return { columnName, fieldType: 'UUID', needsUuid: true };
    }
    if (['created_at', 'updated_at', 'deleted_at'].includes(columnName)) {
      return { columnName, fieldType: 'DATETIME', needsUuid: false };
    }
    if (columnName === 'version') {
      return { columnName, fieldType: 'NUMBER', needsUuid: false };
    }
    if (columnName === 'status') {
      return { columnName, fieldType: 'TEXT', needsUuid: false };
    }
    return null;
  }

  private getQueryableColumns(collection: any): Map<string, QueryableColumn> {
    const fields = collection.fields as DynamicFieldMetadata[];
    const queryableColumns = new Map<string, QueryableColumn>();

    for (const field of fields) {
      const columnName = this.sanitizeIdentifier(field.fieldName);
      queryableColumns.set(columnName, {
        columnName,
        fieldType: field.fieldType,
        needsUuid: field.fieldType === 'RELATION',
      });
    }

    for (const relationship of (collection.sourceRelationships || []) as DynamicRelationshipMetadata[]) {
      if (!['MANY_TO_ONE', 'ONE_TO_ONE'].includes(relationship.relationType)) continue;

      const relationName = this.sanitizeIdentifier(relationship.relationName);
      const columnName = `${relationName}_id`;
      const column = { columnName, fieldType: 'RELATION', needsUuid: true };

      queryableColumns.set(relationName, column);
      queryableColumns.set(columnName, column);
    }

    for (const relationship of (collection.targetRelationships || []) as DynamicRelationshipMetadata[]) {
      if (relationship.relationType !== 'ONE_TO_MANY' || !relationship.sourceCollection) continue;

      const sourceTable = this.sanitizeIdentifier(relationship.sourceCollection.tableName);
      const columnName = `${sourceTable}_id`;
      queryableColumns.set(columnName, { columnName, fieldType: 'RELATION', needsUuid: true });
    }

    for (const columnName of this.systemColumns) {
      const metadata = this.getSystemColumnMetadata(columnName);
      if (metadata) queryableColumns.set(columnName, metadata);
    }

    return queryableColumns;
  }

  private parseFilterKey(key: string): { fieldName: string; operator: FilterOperator } {
    const operatorSuffixes: Array<[string, FilterOperator]> = [
      ['_startsWith', 'startsWith'],
      ['_starts_with', 'startsWith'],
      ['_endsWith', 'endsWith'],
      ['_ends_with', 'endsWith'],
      ['_contains', 'contains'],
      ['_between', 'between'],
      ['_isNull', 'isNull'],
      ['_is_null', 'isNull'],
      ['_gte', 'gte'],
      ['_lte', 'lte'],
      ['_gt', 'gt'],
      ['_lt', 'lt'],
      ['_in', 'in'],
      ['_ne', 'ne'],
    ];

    for (const [suffix, operator] of operatorSuffixes) {
      if (key.endsWith(suffix)) {
        return { fieldName: key.slice(0, -suffix.length), operator };
      }
    }

    return { fieldName: key, operator: 'exact' };
  }

  private isTextLikeField(fieldType: string): boolean {
    return ['TEXT', 'TEXTAREA', 'RICH_TEXT', 'UPLOAD', 'EMAIL', 'PASSWORD', 'SELECT'].includes(fieldType);
  }

  private isComparableField(fieldType: string): boolean {
    return ['NUMBER', 'DATE', 'DATETIME'].includes(fieldType);
  }

  private parseBoolean(value: any): boolean {
    if (typeof value === 'boolean') return value;
    const normalized = String(value).trim().toLowerCase();
    return ['true', '1', 'yes'].includes(normalized);
  }

  private escapeLikeValue(value: string): string {
    return value.replace(/[\\%_]/g, (match) => `\\${match}`);
  }

  private addValue(values: any[], value: any, needsUuid = false, fieldType?: string): string {
    values.push(value);
    return this.placeholder(values.length, needsUuid, fieldType);
  }

  private splitListValue(value: any): any[] {
    const values = Array.isArray(value) ? value : String(value).split(',');
    return values
      .flatMap((item) => String(item).split(','))
      .map((item) => item.trim())
      .filter(Boolean);
  }

  private validateUuidFilterValue(column: QueryableColumn, value: any): void {
    if (!column.needsUuid || this.isEmpty(value)) return;
    if (typeof value !== 'string' || !this.isUuid(value)) {
      throw new BadRequestException(`Filter "${column.columnName}" must be a valid UUID.`);
    }
  }

  private buildFilterClause(
    column: QueryableColumn,
    operator: FilterOperator,
    rawValue: any,
    values: any[],
  ): string | null {
    const columnIdentifier = this.quoteIdentifier(column.columnName);
    const value = this.firstQueryValue(rawValue);

    if (operator === 'isNull') {
      return this.parseBoolean(value) ? `${columnIdentifier} IS NULL` : `${columnIdentifier} IS NOT NULL`;
    }

    if (this.isEmpty(value)) return null;

    switch (operator) {
      case 'exact': {
        this.validateUuidFilterValue(column, value);
        const placeholder = this.addValue(values, value, column.needsUuid, column.fieldType);
        return `${columnIdentifier} = ${placeholder}`;
      }
      case 'ne': {
        this.validateUuidFilterValue(column, value);
        const placeholder = this.addValue(values, value, column.needsUuid, column.fieldType);
        return `${columnIdentifier} <> ${placeholder}`;
      }
      case 'contains':
      case 'startsWith':
      case 'endsWith': {
        if (!this.isTextLikeField(column.fieldType)) {
          throw new BadRequestException(`Filter "${operator}" is only supported for text fields.`);
        }

        const escaped = this.escapeLikeValue(String(value));
        const pattern = operator === 'contains'
          ? `%${escaped}%`
          : operator === 'startsWith'
            ? `${escaped}%`
            : `%${escaped}`;
        const placeholder = this.addValue(values, pattern, false, column.fieldType);
        return `${columnIdentifier} ILIKE ${placeholder} ESCAPE '\\'`;
      }
      case 'in': {
        const listValues = this.splitListValue(rawValue);
        if (listValues.length === 0) return null;

        for (const item of listValues) {
          this.validateUuidFilterValue(column, item);
        }

        const placeholders = listValues
          .map((item) => this.addValue(values, item, column.needsUuid, column.fieldType))
          .join(', ');
        return `${columnIdentifier} IN (${placeholders})`;
      }
      case 'gt':
      case 'gte':
      case 'lt':
      case 'lte': {
        if (!this.isComparableField(column.fieldType)) {
          throw new BadRequestException(`Filter "${operator}" is only supported for number and date fields.`);
        }

        const sqlOperator = operator === 'gt' ? '>' : operator === 'gte' ? '>=' : operator === 'lt' ? '<' : '<=';
        const placeholder = this.addValue(values, value, false, column.fieldType);
        return `${columnIdentifier} ${sqlOperator} ${placeholder}`;
      }
      case 'between': {
        if (!this.isComparableField(column.fieldType)) {
          throw new BadRequestException('Filter "between" is only supported for number and date fields.');
        }

        const [start, end] = this.splitListValue(rawValue);
        if (this.isEmpty(start) || this.isEmpty(end)) {
          throw new BadRequestException(`Filter "${column.columnName}_between" requires two comma-separated values.`);
        }

        const startPlaceholder = this.addValue(values, start, false, column.fieldType);
        const endPlaceholder = this.addValue(values, end, false, column.fieldType);
        return `${columnIdentifier} BETWEEN ${startPlaceholder} AND ${endPlaceholder}`;
      }
      default:
        return null;
    }
  }


  private buildOrderBy(queryFilters: any, queryableColumns: Map<string, QueryableColumn>): string {
    const sort = this.firstQueryValue(queryFilters.sort);
    const order = String(this.firstQueryValue(queryFilters.order) || 'desc').toLowerCase() === 'asc' ? 'ASC' : 'DESC';

    if (!sort) {
      return 'created_at DESC';
    }

    const sortField = this.sanitizeIdentifier(String(sort));
    const column = queryableColumns.get(sortField);
    if (!column) {
      throw new BadRequestException(`Sort field "${sort}" is not defined for this collection.`);
    }

    return `${this.quoteIdentifier(column.columnName)} ${order}`;
  }

  private addGlobalSearchClause(
    fields: DynamicFieldMetadata[],
    queryFilters: any,
    whereClauses: string[],
    values: any[],
  ): void {
    const q = this.firstQueryValue(queryFilters.q);
    if (this.isEmpty(q)) return;

    const searchableFields = fields
      .filter((field) => this.isTextLikeField(field.fieldType))
      .map((field) => this.sanitizeIdentifier(field.fieldName));

    if (searchableFields.length === 0) return;

    const placeholder = this.addValue(values, `%${this.escapeLikeValue(String(q))}%`);
    const clauses = searchableFields.map((fieldName) => `${this.quoteIdentifier(fieldName)} ILIKE ${placeholder} ESCAPE '\\'`);
    whereClauses.push(`(${clauses.join(' OR ')})`);
  }

  private populateQueryHelpers() {
    return {
      getCollectionById: (id: string) => this.getCollectionById(id),
      sanitizeIdentifier: (name: string) => this.sanitizeIdentifier(name),
      getQueryableColumns: (collection: any) => this.getQueryableColumns(collection),
      parseFilterKey: (key: string) => this.parseFilterKey(key),
      buildFilterClause: (column: QueryableColumn, operator: FilterOperator, value: any, values: any[]) =>
        this.buildFilterClause(column, operator, value, values),
      quoteIdentifier: (name: string) => this.quoteIdentifier(name),
    };
  }

  async findAll(slug: string, queryFilters: any = {}) {
    const collection = await this.getCollection(slug);
    const table = this.sanitizeIdentifier(collection.tableName);
    const fields = collection.fields as DynamicFieldMetadata[];
    const queryableColumns = this.getQueryableColumns(collection);

    const page = Number(queryFilters.page) || 1;
    const limit = Number(queryFilters.limit) || 50;
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));
    const skip = (safePage - 1) * safeLimit;

    const tableIdentifier = this.quoteIdentifier(table);
    const whereClauses: string[] = ['deleted_at IS NULL'];
    const values: any[] = [];
    const reservedQueryParams = new Set(['page', 'limit', 'q', 'sort', 'order']);

    // 1. Separate include parameter and prefix child filters
    const { include, ...restFilters } = queryFilters;
    const parentFilters: any = {};
    const childFiltersMap = new Map<string, any>();

    const relationsToInclude = include
      ? String(include)
          .split(',')
          .map((r) => r.trim())
          .filter(Boolean)
      : [];

    for (const [key, value] of Object.entries(restFilters)) {
      const dotIndex = key.indexOf('.');
      if (dotIndex > -1) {
        const relName = key.substring(0, dotIndex);
        const childKey = key.substring(dotIndex + 1);
        if (relationsToInclude.includes(relName)) {
          if (!childFiltersMap.has(relName)) {
            childFiltersMap.set(relName, {});
          }
          childFiltersMap.get(relName)[childKey] = value;
        }
      } else {
        parentFilters[key] = value;
      }
    }

    this.addGlobalSearchClause(fields, parentFilters, whereClauses, values);

    // Filter out control parameters and build dynamic WHERE constraints.
    for (const key of Object.keys(parentFilters)) {
      if (reservedQueryParams.has(key)) continue;

      const { fieldName, operator } = this.parseFilterKey(key);
      const column = queryableColumns.get(fieldName);

      if (!column) continue;

      const clause = this.buildFilterClause(column, operator, parentFilters[key], values);
      if (clause) whereClauses.push(clause);
    }

    const selectFieldsSql = await buildPopulateSelect(collection, table, relationsToInclude, values, childFiltersMap, this.populateQueryHelpers());
    const orderBy = this.buildOrderBy(queryFilters, queryableColumns);

    try {
      const itemsSql = `SELECT ${selectFieldsSql} FROM ${tableIdentifier} WHERE ${whereClauses.join(' AND ')} ORDER BY ${orderBy} LIMIT $${values.length + 1} OFFSET $${values.length + 2}`;
      const countSql = `SELECT COUNT(*)::int AS count FROM ${tableIdentifier} WHERE ${whereClauses.join(' AND ')}`;

      const itemsArgs = [...values, safeLimit, skip];
      const itemsPromise = this.prisma.client.$queryRawUnsafe(itemsSql, ...itemsArgs) as Promise<any[]>;
      const countPromise = this.prisma.client.$queryRawUnsafe(countSql, ...values) as Promise<Array<{ count: number }>>;

      const [items, countRows] = await Promise.all([itemsPromise, countPromise]);

      const castedItems = items.map((item) => this.castRecordValues(collection, item));
      return {
        items: castedItems,
        total: Number(countRows[0]?.count || 0),
        page: safePage,
        limit: safeLimit,
      };
    } catch (error) {
      this.handleDatabaseError(error, table);
    }
  }

  async findOne(slug: string, id: string, queryFilters: any = {}): Promise<any> {
    if (!this.isUuid(id)) {
      throw new BadRequestException(`Invalid ID format "${id}". Must be a valid UUID.`);
    }
    const collection = await this.getCollection(slug);
    const table = this.sanitizeIdentifier(collection.tableName);
    const tableIdentifier = this.quoteIdentifier(table);

    const { include, ...restFilters } = queryFilters;
    const relationsToInclude = include
      ? String(include)
          .split(',')
          .map((r) => r.trim())
          .filter(Boolean)
      : [];

    const values: any[] = [id];

    const childFiltersMap = new Map<string, Record<string, any>>();
    for (const [key, value] of Object.entries(restFilters)) {
      const dotIndex = key.indexOf('.');
      if (dotIndex < 0) continue;
      const relationName = key.slice(0, dotIndex);
      if (!relationsToInclude.includes(relationName)) continue;
      const childKey = key.slice(dotIndex + 1);
      if (!childFiltersMap.has(relationName)) childFiltersMap.set(relationName, {});
      childFiltersMap.get(relationName)![childKey] = value;
    }

    const selectFieldsSql = await buildPopulateSelect(collection, table, relationsToInclude, values, childFiltersMap, this.populateQueryHelpers());
    try {
      const sql = `SELECT ${selectFieldsSql} FROM ${tableIdentifier} WHERE id = $1::uuid AND deleted_at IS NULL LIMIT 1`;
      const records = (await this.prisma.client.$queryRawUnsafe(sql, ...values)) as any[];
      if (records.length === 0) {
        throw new NotFoundException(`Record with ID ${id} not found in collection "${slug}"`);
      }
      return this.castRecordValues(collection, records[0]);
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.handleDatabaseError(error, table);
    }
  }


  async create(slug: string, data: any, userId?: string, tx?: any): Promise<any> {
    const { _relations, ...mainData } = data;

    const collection = await this.getCollection(slug);
    const table = this.sanitizeIdentifier(collection.tableName);
    const fields = collection.fields as DynamicFieldMetadata[];
    const tableIdentifier = this.quoteIdentifier(table);
    const contentColumns = this.prepareColumns(collection, mainData);

    this.validateRequiredFields(fields, contentColumns);
    await this.validateColumns(table, contentColumns);

    const executeInsert = async (dbClient: any) => {
      const systemColumns: (PreparedColumn & { fieldType?: string })[] = [
        { columnName: 'id', value: crypto.randomUUID(), needsUuid: true },
        { columnName: 'created_at', value: new Date(), needsUuid: false, fieldType: 'DATETIME' },
        { columnName: 'updated_at', value: new Date(), needsUuid: false, fieldType: 'DATETIME' },
        { columnName: 'status', value: 'ACTIVE', needsUuid: false },
        { columnName: 'version', value: 1, needsUuid: false },
      ];

      if (userId) {
        systemColumns.push(
          { columnName: 'created_by', value: userId, needsUuid: true },
          { columnName: 'updated_by', value: userId, needsUuid: true },
        );
      }

      const allColumns = [...systemColumns, ...contentColumns];
      const columnsSql = allColumns.map((column) => this.quoteIdentifier(column.columnName)).join(', ');
      const placeholders = allColumns.map((column, index) => 
        this.placeholder(index + 1, column.needsUuid, column.field?.fieldType || (column as any).fieldType)
      ).join(', ');
      const values = allColumns.map((column) => this.serializeDatabaseValue(column.field, column.value));
      
      const sql = `INSERT INTO ${tableIdentifier} (${columnsSql}) VALUES (${placeholders}) RETURNING *`;
      const result = (await dbClient.$queryRawUnsafe(sql, ...values)) as any[];
      return result[0];
    };

    if (!_relations || Object.keys(_relations).length === 0) {
      const dbClient = tx || this.prisma.client;
      try {
        const parentRecord = await executeInsert(dbClient);
        return this.castRecordValues(collection, parentRecord);
      } catch (error) {
        this.handleDatabaseError(error, table);
      }
    }

    const runInTransaction = async (transactionClient: any) => {
      const parentRecord = await executeInsert(transactionClient);

      // Lock-order sorting to prevent PostgreSQL deadlocks
      const sortedRelations = Object.entries(_relations).sort(([a], [b]) => a.localeCompare(b));

      for (const [relationSlug, relationRecords] of sortedRelations) {
        if (!Array.isArray(relationRecords)) continue;

        const childCollection = await this.getCollection(relationSlug);
        
        // SECURITY: Verify that the child collection is actually a declared relationship of the parent
        const isLegitRelation = collection.targetRelationships?.some(
          (rel: any) => rel.sourceCollectionId === childCollection.id
        );
        if (!isLegitRelation) {
          throw new BadRequestException(`Collection "${relationSlug}" is not a valid relationship of "${slug}".`);
        }

        // Resolve exact relation field from CmsRelationship metadata
        let fkColumn = `${table}_id`;
        const sourceRel = childCollection.sourceRelationships?.find(
          (rel: any) => ['MANY_TO_ONE', 'ONE_TO_ONE'].includes(rel.relationType) && rel.targetCollectionId === collection.id
        );
        if (sourceRel) {
          fkColumn = `${this.sanitizeIdentifier(sourceRel.relationName)}_id`;
        } else {
          const targetRel = childCollection.targetRelationships?.find(
            (rel: any) => rel.relationType === 'ONE_TO_MANY' && rel.sourceCollectionId === collection.id
          );
          if (targetRel) {
            fkColumn = `${this.sanitizeIdentifier(targetRel.relationName)}_id`;
          }
        }
        console.log("Resolved foreign key column: ", fkColumn);

        // Iterate records with index tracking for structured errors
        for (let index = 0; index < relationRecords.length; index++) {
          const record = relationRecords[index];
          const recordWithFk = {
            ...record,
            [fkColumn]: parentRecord.id,
          };

          try {
            await this.create(relationSlug, recordWithFk, userId, transactionClient);
          } catch (err: any) {
            // Throw structured, clear validation errors for API consumers
            throw new BadRequestException({
              statusCode: 400,
              message: `Validation failed in related collection "${relationSlug}" at index ${index}`,
              error: err.response?.message || err.message,
              relation: relationSlug,
              index,
            });
          }
        }
      }

      return parentRecord;
    };

    try {
      if (tx) {
        const result = await runInTransaction(tx);
        return this.castRecordValues(collection, result);
      } else {
        const result = await this.prisma.client.$transaction(async (newTx: any) => {
          return await runInTransaction(newTx);
        });
        return this.castRecordValues(collection, result);
      }
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.handleDatabaseError(error, table);
    }
  }

  async update(slug: string, id: string, data: any, userId?: string): Promise<any> {
    if (!this.isUuid(id)) {
      throw new BadRequestException(`Invalid ID format "${id}". Must be a valid UUID.`);
    }
    const collection = await this.getCollection(slug);
    const table = this.sanitizeIdentifier(collection.tableName);
    const tableIdentifier = this.quoteIdentifier(table);
    const contentColumns = this.prepareColumns(collection, data);

    if (contentColumns.length === 0) {
      throw new BadRequestException('No valid content fields were provided for update.');
    }

    await this.validateColumns(table, contentColumns, id);

    const sets: string[] = ['"updated_at" = $1::timestamptz', '"version" = "version" + 1'];
    const values: any[] = [new Date()];

    const currentRows = (await this.prisma.client.$queryRawUnsafe(
      `SELECT version FROM ${tableIdentifier} WHERE id = $1::uuid AND deleted_at IS NULL`,
      id,
    )) as Array<{ version: number }>;
    if (currentRows.length === 0) throw new NotFoundException('Record not found or already deleted');
    const expectedVersion = currentRows[0].version;

    if (userId) {
      sets.push(`"updated_by" = ${this.placeholder(values.length + 1, true)}`);
      values.push(userId);
    }

    for (const column of contentColumns) {
      const paramIndex = values.length + 1;
      sets.push(`${this.quoteIdentifier(column.columnName)} = ${this.placeholder(paramIndex, column.needsUuid, column.field?.fieldType)}`);
      values.push(this.serializeDatabaseValue(column.field, column.value));
    }

    values.push(id);
    try {
      const sql = `UPDATE ${tableIdentifier} SET ${sets.join(', ')} WHERE id = $${values.length}::uuid AND deleted_at IS NULL AND version = $${values.length + 1} RETURNING *`;
      values.push(expectedVersion);
      const result = (await this.prisma.client.$queryRawUnsafe(sql, ...values)) as any[];
      if (result.length === 0) {
        throw new ConflictException('The record was changed by another request. Reload it and retry.');
      }
      return this.castRecordValues(collection, result[0]);
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.handleDatabaseError(error, table);
    }
  }

  async delete(slug: string, id: string, userId?: string): Promise<any> {
    if (!this.isUuid(id)) {
      throw new BadRequestException(`Invalid ID format "${id}". Must be a valid UUID.`);
    }
    const collection = await this.getCollection(slug);
    const table = this.sanitizeIdentifier(collection.tableName);
    const tableIdentifier = this.quoteIdentifier(table);

    try {
      const deletedAt = new Date();
      const sql = userId
        ? `UPDATE ${tableIdentifier} SET deleted_at = $1, updated_at = $1, updated_by = $2::uuid, status = 'INACTIVE', version = version + 1 WHERE id = $3::uuid AND deleted_at IS NULL RETURNING *`
        : `UPDATE ${tableIdentifier} SET deleted_at = $1, updated_at = $1, status = 'INACTIVE', version = version + 1 WHERE id = $2::uuid AND deleted_at IS NULL RETURNING *`;
      const values = userId ? [deletedAt, userId, id] : [deletedAt, id];
      const result = (await this.prisma.client.$queryRawUnsafe(sql, ...values)) as any[];
      if (result.length === 0) {
        throw new NotFoundException(`Record not found or already deleted`);
      }
      return { success: true, message: 'Record soft deleted successfully' };
    } catch (error) {
      if (error instanceof HttpException) throw error;
      this.handleDatabaseError(error, table);
    }
  }

  private castRecordValues(collection: any, record: any): any {
    if (!record) return record;
    const fields = collection.fields as DynamicFieldMetadata[];
    for (const field of fields) {
      const colName = this.sanitizeIdentifier(field.fieldName);
      if (field.fieldType === 'NUMBER' && record[colName] !== undefined && record[colName] !== null) {
        record[colName] = Number(record[colName]);
      }
    }
    return record;
  }

  private handleDatabaseError(error: any, table: string): never {
    const message = error.message || String(error);
    
    // PostgreSQL Foreign Key Violation (23503)
    if (error.code === '23503' || message.includes('violates foreign key constraint')) {
      const detail = error.detail || '';
      const match = detail.match(/Key \(([^)]+)\)=\(([^)]+)\) is not present in table "([^"]+)"/);
      if (match) {
        const [_, column, value, targetTable] = match;
        throw new BadRequestException(
          `Validation failed: The referenced record with ID "${value}" in field "${column}" does not exist in table "${targetTable}".`
        );
      }
      throw new BadRequestException(`Validation failed: Referenced relationship record does not exist.`);
    }

    // PostgreSQL Unique Violation (23505)
    if (error.code === '23505' || message.includes('already exists')) {
      const detail = error.detail || '';
      const match = detail.match(/Key \(([^)]+)\)=\(([^)]+)\) already exists/);
      if (match) {
        const [_, column, value] = match;
        throw new BadRequestException(`Field "${column}" must be unique. The value "${value}" already exists.`);
      }
    }

    // PostgreSQL Table not found (42P01)
    if (error.code === '42P01' || message.includes('does not exist')) {
      throw new NotFoundException(`The requested collection table "${table}" does not exist in the database.`);
    }

    // PostgreSQL invalid input syntax (22P02)
    if (error.code === '22P02' || message.includes('invalid input syntax')) {
      throw new BadRequestException('Invalid data type or syntax provided for one or more fields.');
    }

    const safeMessage =
      process.env.NODE_ENV === 'production'
        ? `Database operation failed for collection "${table}".`
        : `Database operation failed on table "${table}": ${message}`;

    throw new BadRequestException(safeMessage);
  }
}
