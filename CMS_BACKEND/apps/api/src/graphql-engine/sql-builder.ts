import { BadRequestException, Injectable } from '@nestjs/common';
import {
  BuiltListQuery,
  BuiltRecordQuery,
  DynamicCollectionMetadata,
  DynamicFieldMetadata,
  FilterOperator,
  QueryableColumn,
} from './graphql-engine.types';

type ParsedSelection = {
  rootFields: string[];
  relationFields: Map<string, string[]>;
  includedRelations: string[];
  selectedFields: string[];
};

type RelationBuildContext = {
  childCollection: DynamicCollectionMetadata;
  childAlias: string;
  isArrayRelation: boolean;
  joinConditionSql: string;
};

@Injectable()
export class GraphQLSQLBuilder {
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

  buildListQuery(
    collection: DynamicCollectionMetadata,
    rawFilter: Record<string, unknown> = {},
    rawFields: string[] = [],
    pageArg?: number,
    limitArg?: number,
  ): BuiltListQuery {
    const table = this.sanitizeIdentifier(collection.tableName);
    const tableIdentifier = this.quoteIdentifier(table);
    const filter = { ...rawFilter };
    const queryableColumns = this.getQueryableColumns(collection);
    const selection = this.parseSelection(collection, filter, rawFields);

    const page = Number(pageArg ?? filter.page) || 1;
    const limit = Number(limitArg ?? filter.limit) || 50;
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));
    const skip = (safePage - 1) * safeLimit;

    const values: unknown[] = [];
    const whereClauses = ['t."deleted_at" IS NULL'];
    const { parentFilters, childFilters } = this.splitFilters(filter, selection.includedRelations);

    this.addGlobalSearchClause(collection.fields, parentFilters, whereClauses, values, 't');

    const reservedQueryParams = new Set(['page', 'limit', 'q', 'sort', 'order', 'include', 'fields']);
    for (const key of Object.keys(parentFilters)) {
      if (reservedQueryParams.has(key)) continue;

      const { fieldName, operator } = this.parseFilterKey(key);
      const column = queryableColumns.get(fieldName);
      if (!column) {
        throw new BadRequestException(`Filter field "${fieldName}" is not defined for collection "${collection.slug}".`);
      }

      const clause = this.buildFilterClause(column, operator, parentFilters[key], values, 't');
      if (clause) whereClauses.push(clause);
    }

    const countValues = values.slice();
    const dataSql = this.buildJsonObjectSql('t', selection.rootFields, queryableColumns);
    const relationsSql = this.buildRelationsJsonSql(collection, selection, childFilters, values);
    const orderBy = this.buildOrderBy(filter, queryableColumns, 't');
    const whereSql = whereClauses.join(' AND ');

    const limitPlaceholder = this.addValue(values, safeLimit);
    const offsetPlaceholder = this.addValue(values, skip);
    const itemsSql = `
      SELECT
        t."id" AS "id",
        t."status" AS "status",
        t."created_at" AS "createdAt",
        t."updated_at" AS "updatedAt",
        ${dataSql} AS "data",
        ${relationsSql} AS "relations"
      FROM ${tableIdentifier} t
      WHERE ${whereSql}
      ORDER BY ${orderBy}
      LIMIT ${limitPlaceholder}
      OFFSET ${offsetPlaceholder}
    `;

    const countSql = `SELECT COUNT(*)::int AS count FROM ${tableIdentifier} t WHERE ${whereSql}`;

    return {
      itemsSql,
      countSql,
      values,
      countValues,
      page: safePage,
      limit: safeLimit,
      selectedFields: selection.selectedFields,
      includedRelations: selection.includedRelations,
    };
  }

  buildRecordQuery(
    collection: DynamicCollectionMetadata,
    id: string,
    rawFilter: Record<string, unknown> = {},
    rawFields: string[] = [],
  ): BuiltRecordQuery {
    if (!this.isUuid(id)) {
      throw new BadRequestException(`Invalid ID format "${id}". Must be a valid UUID.`);
    }

    const table = this.sanitizeIdentifier(collection.tableName);
    const tableIdentifier = this.quoteIdentifier(table);
    const filter = { ...rawFilter };
    const values: unknown[] = [id];
    const queryableColumns = this.getQueryableColumns(collection);
    const selection = this.parseSelection(collection, filter, rawFields);
    const { childFilters } = this.splitFilters(filter, selection.includedRelations);
    const dataSql = this.buildJsonObjectSql('t', selection.rootFields, queryableColumns);
    const relationsSql = this.buildRelationsJsonSql(collection, selection, childFilters, values);

    const sql = `
      SELECT
        t."id" AS "id",
        t."status" AS "status",
        t."created_at" AS "createdAt",
        t."updated_at" AS "updatedAt",
        ${dataSql} AS "data",
        ${relationsSql} AS "relations"
      FROM ${tableIdentifier} t
      WHERE t."id" = $1::uuid AND t."deleted_at" IS NULL
      LIMIT 1
    `;

    return {
      sql,
      values,
      selectedFields: selection.selectedFields,
      includedRelations: selection.includedRelations,
    };
  }

  private parseSelection(
    collection: DynamicCollectionMetadata,
    filter: Record<string, unknown>,
    fields: string[],
  ): ParsedSelection {
    const includedRelations = new Set(this.parseInclude(filter.include));
    const relationFields = new Map<string, string[]>();
    const rootFields: string[] = [];
    const selectedFields: string[] = [];
    const fieldList = fields.filter((field) => typeof field === 'string' && field.trim().length > 0);

    if (fieldList.length === 0) {
      rootFields.push(...collection.fields.map((field) => this.sanitizeIdentifier(field.fieldName)));
      selectedFields.push(...rootFields);
    }

    for (const rawField of fieldList) {
      const field = rawField.trim();
      selectedFields.push(field);

      if (!field.includes('.')) {
        rootFields.push(this.sanitizeIdentifier(field));
        continue;
      }

      const [rawRelationName, ...childParts] = field.split('.');
      const relationName = this.sanitizeIdentifier(rawRelationName);
      const childField = this.sanitizeIdentifier(childParts.join('_'));
      if (!childField) {
        throw new BadRequestException(`Nested field "${field}" must include a child field name.`);
      }

      includedRelations.add(relationName);
      const current = relationFields.get(relationName) || [];
      current.push(childField);
      relationFields.set(relationName, current);
    }

    this.validateRootFields(collection, rootFields);

    return {
      rootFields: this.unique(rootFields),
      relationFields,
      includedRelations: [...includedRelations],
      selectedFields: this.unique(selectedFields),
    };
  }

  private splitFilters(filter: Record<string, unknown>, includedRelations: string[]) {
    const parentFilters: Record<string, unknown> = {};
    const childFilters = new Map<string, Record<string, unknown>>();

    for (const [key, value] of Object.entries(filter)) {
      const dotIndex = key.indexOf('.');
      if (dotIndex === -1) {
        parentFilters[key] = value;
        continue;
      }

      const relationName = this.sanitizeIdentifier(key.substring(0, dotIndex));
      const childKey = key.substring(dotIndex + 1);
      if (!includedRelations.includes(relationName)) continue;

      if (!childFilters.has(relationName)) {
        childFilters.set(relationName, {});
      }
      childFilters.get(relationName)![childKey] = value;
    }

    return { parentFilters, childFilters };
  }

  private buildRelationsJsonSql(
    collection: DynamicCollectionMetadata,
    selection: ParsedSelection,
    childFilters: Map<string, Record<string, unknown>>,
    values: unknown[],
  ): string {
    if (selection.includedRelations.length === 0) {
      return `'{}'::jsonb`;
    }

    const relationPairs: string[] = [];
    selection.includedRelations.forEach((relationName, index) => {
      const context = this.resolveRelationship(collection, relationName, `r${index}`);
      const childColumns = this.getQueryableColumns(context.childCollection);
      const requestedFields = selection.relationFields.get(relationName);
      const childFields = requestedFields && requestedFields.length > 0
        ? this.unique(requestedFields)
        : ['id', ...context.childCollection.fields.map((field) => this.sanitizeIdentifier(field.fieldName))];

      this.validateChildFields(context.childCollection, relationName, childFields);

      const childDataSql = this.buildJsonObjectSql(context.childAlias, childFields, childColumns);
      const childWhereClauses = [`${context.childAlias}."deleted_at" IS NULL`, context.joinConditionSql];
      const filters = childFilters.get(relationName) || {};

      for (const key of Object.keys(filters)) {
        const { fieldName, operator } = this.parseFilterKey(key);
        const column = childColumns.get(fieldName);
        if (!column) {
          throw new BadRequestException(`Filter field "${relationName}.${fieldName}" is not defined.`);
        }

        const clause = this.buildFilterClause(column, operator, filters[key], values, context.childAlias);
        if (clause) childWhereClauses.push(clause);
      }

      const childTable = this.quoteIdentifier(context.childCollection.tableName);
      const relationSql = context.isArrayRelation
        ? `(
            SELECT COALESCE(jsonb_agg(${childDataSql}), '[]'::jsonb)
            FROM ${childTable} ${context.childAlias}
            WHERE ${childWhereClauses.join(' AND ')}
          )`
        : `(
            SELECT ${childDataSql}
            FROM ${childTable} ${context.childAlias}
            WHERE ${childWhereClauses.join(' AND ')}
            LIMIT 1
          )`;

      relationPairs.push(`'${relationName}', COALESCE(${relationSql}, ${context.isArrayRelation ? `'[]'::jsonb` : `'null'::jsonb`})`);
    });

    return `jsonb_build_object(${relationPairs.join(', ')})`;
  }

  private resolveRelationship(
    collection: DynamicCollectionMetadata,
    relationName: string,
    childAlias: string,
  ): RelationBuildContext {
    const table = this.sanitizeIdentifier(collection.tableName);
    const sourceRel = (collection.sourceRelationships || []).find(
      (rel) => this.sanitizeIdentifier(rel.relationName) === relationName,
    );

    if (sourceRel?.targetCollection) {
      const childTable = this.sanitizeIdentifier(sourceRel.targetCollection.tableName);
      if (['MANY_TO_ONE', 'ONE_TO_ONE'].includes(sourceRel.relationType)) {
        return {
          childCollection: sourceRel.targetCollection,
          childAlias,
          isArrayRelation: false,
          joinConditionSql: `${childAlias}."id" = t.${this.quoteIdentifier(`${relationName}_id`)}`,
        };
      }
      if (sourceRel.relationType === 'ONE_TO_MANY') {
        return {
          childCollection: sourceRel.targetCollection,
          childAlias,
          isArrayRelation: true,
          joinConditionSql: `${childAlias}.${this.quoteIdentifier(`${table}_id`)} = t."id"`,
        };
      }
      return {
        childCollection: sourceRel.targetCollection,
        childAlias,
        isArrayRelation: true,
        joinConditionSql: `${childAlias}."id" IN (SELECT target_id FROM ${this.quoteIdentifier(`_join_${table}_${childTable}`)} WHERE source_id = t."id")`,
      };
    }

    const targetRel = (collection.targetRelationships || []).find(
      (rel) => this.sanitizeIdentifier(rel.relationName) === relationName,
    );

    if (targetRel?.sourceCollection) {
      const childTable = this.sanitizeIdentifier(targetRel.sourceCollection.tableName);
      if (targetRel.relationType === 'ONE_TO_MANY') {
        return {
          childCollection: targetRel.sourceCollection,
          childAlias,
          isArrayRelation: false,
          joinConditionSql: `${childAlias}."id" = t.${this.quoteIdentifier(`${relationName}_id`)}`,
        };
      }
      if (['MANY_TO_ONE', 'ONE_TO_ONE'].includes(targetRel.relationType)) {
        return {
          childCollection: targetRel.sourceCollection,
          childAlias,
          isArrayRelation: true,
          joinConditionSql: `${childAlias}.${this.quoteIdentifier(`${relationName}_id`)} = t."id"`,
        };
      }
      return {
        childCollection: targetRel.sourceCollection,
        childAlias,
        isArrayRelation: true,
        joinConditionSql: `${childAlias}."id" IN (SELECT source_id FROM ${this.quoteIdentifier(`_join_${childTable}_${table}`)} WHERE target_id = t."id")`,
      };
    }

    throw new BadRequestException(`Relationship "${relationName}" is not defined for collection "${collection.slug}".`);
  }

  private buildJsonObjectSql(alias: string, fields: string[], queryableColumns: Map<string, QueryableColumn>): string {
    const pairs = this.unique(fields).map((fieldName) => {
      const column = queryableColumns.get(fieldName);
      if (!column) {
        throw new BadRequestException(`Field "${fieldName}" is not defined for this collection.`);
      }
      return `'${fieldName}', ${alias}.${this.quoteIdentifier(column.columnName)}`;
    });

    return pairs.length > 0 ? `jsonb_build_object(${pairs.join(', ')})` : `'{}'::jsonb`;
  }

  private validateRootFields(collection: DynamicCollectionMetadata, fields: string[]): void {
    const queryableColumns = this.getQueryableColumns(collection);
    for (const field of fields) {
      if (!queryableColumns.has(field)) {
        throw new BadRequestException(`Field "${field}" is not defined for collection "${collection.slug}".`);
      }
    }
  }

  private validateChildFields(
    collection: DynamicCollectionMetadata,
    relationName: string,
    fields: string[],
  ): void {
    const queryableColumns = this.getQueryableColumns(collection);
    for (const field of fields) {
      if (!queryableColumns.has(field)) {
        throw new BadRequestException(`Field "${relationName}.${field}" is not defined.`);
      }
    }
  }

  private getQueryableColumns(collection: DynamicCollectionMetadata): Map<string, QueryableColumn> {
    const queryableColumns = new Map<string, QueryableColumn>();

    for (const field of collection.fields) {
      const columnName = this.sanitizeIdentifier(field.fieldName);
      queryableColumns.set(columnName, {
        columnName,
        fieldType: field.fieldType,
        needsUuid: field.fieldType === 'RELATION',
      });
    }

    for (const relationship of collection.sourceRelationships || []) {
      if (!['MANY_TO_ONE', 'ONE_TO_ONE'].includes(relationship.relationType)) continue;

      const relationName = this.sanitizeIdentifier(relationship.relationName);
      const columnName = `${relationName}_id`;
      const column = { columnName, fieldType: 'RELATION', needsUuid: true };
      queryableColumns.set(relationName, column);
      queryableColumns.set(columnName, column);
    }

    for (const columnName of this.systemColumns) {
      const metadata = this.getSystemColumnMetadata(columnName);
      if (metadata) queryableColumns.set(columnName, metadata);
    }

    return queryableColumns;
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

  private buildOrderBy(
    queryFilters: Record<string, unknown>,
    queryableColumns: Map<string, QueryableColumn>,
    alias: string,
  ): string {
    const sort = this.firstQueryValue(queryFilters.sort);
    const order = String(this.firstQueryValue(queryFilters.order) || 'desc').toLowerCase() === 'asc' ? 'ASC' : 'DESC';

    if (!sort) {
      return `${alias}."created_at" DESC`;
    }

    const sortField = this.sanitizeIdentifier(String(sort));
    const column = queryableColumns.get(sortField);
    if (!column) {
      throw new BadRequestException(`Sort field "${sort}" is not defined for this collection.`);
    }

    return `${alias}.${this.quoteIdentifier(column.columnName)} ${order}`;
  }

  private addGlobalSearchClause(
    fields: DynamicFieldMetadata[],
    queryFilters: Record<string, unknown>,
    whereClauses: string[],
    values: unknown[],
    alias: string,
  ): void {
    const q = this.firstQueryValue(queryFilters.q);
    if (this.isEmpty(q)) return;

    const searchableFields = fields
      .filter((field) => this.isTextLikeField(field.fieldType))
      .map((field) => this.sanitizeIdentifier(field.fieldName));

    if (searchableFields.length === 0) return;

    const placeholder = this.addValue(values, `%${this.escapeLikeValue(String(q))}%`);
    const clauses = searchableFields.map((fieldName) => `${alias}.${this.quoteIdentifier(fieldName)} ILIKE ${placeholder} ESCAPE '\\'`);
    whereClauses.push(`(${clauses.join(' OR ')})`);
  }

  private buildFilterClause(
    column: QueryableColumn,
    operator: FilterOperator,
    rawValue: unknown,
    values: unknown[],
    alias: string,
  ): string | null {
    const columnIdentifier = `${alias}.${this.quoteIdentifier(column.columnName)}`;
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
        return { fieldName: this.sanitizeIdentifier(key.slice(0, -suffix.length)), operator };
      }
    }

    return { fieldName: this.sanitizeIdentifier(key), operator: 'exact' };
  }

  private parseInclude(value: unknown): string[] {
    if (this.isEmpty(value)) return [];
    return String(this.firstQueryValue(value))
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .map((item) => this.sanitizeIdentifier(item));
  }

  private placeholder(index: number, needsUuid = false, fieldType?: string): string {
    if (needsUuid) return `$${index}::uuid`;
    if (fieldType === 'DATE') return `$${index}::date`;
    if (fieldType === 'DATETIME') return `$${index}::timestamptz`;
    if (fieldType === 'JSON' || fieldType === 'MULTI_SELECT') return `$${index}::jsonb`;
    if (fieldType === 'NUMBER') return `$${index}::numeric`;
    return `$${index}`;
  }

  private addValue(values: unknown[], value: unknown, needsUuid = false, fieldType?: string): string {
    values.push(value);
    return this.placeholder(values.length, needsUuid, fieldType);
  }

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

  private firstQueryValue(value: unknown): unknown {
    return Array.isArray(value) ? value[0] : value;
  }

  private isEmpty(value: unknown): boolean {
    return value === undefined || value === null || value === '';
  }

  private isUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
  }

  private validateUuidFilterValue(column: QueryableColumn, value: unknown): void {
    if (!column.needsUuid || this.isEmpty(value)) return;
    if (typeof value !== 'string' || !this.isUuid(value)) {
      throw new BadRequestException(`Filter "${column.columnName}" must be a valid UUID.`);
    }
  }

  private isTextLikeField(fieldType: string): boolean {
    return ['TEXT', 'TEXTAREA', 'RICH_TEXT', 'UPLOAD', 'EMAIL', 'PASSWORD', 'SELECT'].includes(fieldType);
  }

  private isComparableField(fieldType: string): boolean {
    return ['NUMBER', 'DATE', 'DATETIME'].includes(fieldType);
  }

  private parseBoolean(value: unknown): boolean {
    if (typeof value === 'boolean') return value;
    const normalized = String(value).trim().toLowerCase();
    return ['true', '1', 'yes'].includes(normalized);
  }

  private escapeLikeValue(value: string): string {
    return value.replace(/[\\%_]/g, (match) => `\\${match}`);
  }

  private splitListValue(value: unknown): unknown[] {
    const values = Array.isArray(value) ? value : String(value).split(',');
    return values
      .flatMap((item) => String(item).split(','))
      .map((item) => item.trim())
      .filter(Boolean);
  }

  private unique(values: string[]): string[] {
    return [...new Set(values)];
  }
}

