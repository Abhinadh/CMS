export type DynamicFieldMetadata = {
  fieldName: string;
  fieldType: string;
};

export type DynamicCollectionMetadata = {
  id: string;
  slug: string;
  tableName: string;
  fields: DynamicFieldMetadata[];
  sourceRelationships?: DynamicRelationshipMetadata[];
  targetRelationships?: DynamicRelationshipMetadata[];
};

export type DynamicRelationshipMetadata = {
  relationName: string;
  relationType: 'ONE_TO_ONE' | 'ONE_TO_MANY' | 'MANY_TO_ONE' | 'MANY_TO_MANY';
  sourceCollectionId: string;
  targetCollectionId: string;
  sourceCollection?: DynamicCollectionMetadata;
  targetCollection?: DynamicCollectionMetadata;
};

export type QueryableColumn = {
  columnName: string;
  fieldType: string;
  needsUuid: boolean;
};

export type FilterOperator =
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

export type DynamicQueryArgs = {
  slug: string;
  id?: string;
  page?: number;
  limit?: number;
  filter?: Record<string, unknown> | null;
  fields?: string[] | null;
};

export type BuiltListQuery = {
  itemsSql: string;
  countSql: string;
  values: unknown[];
  countValues: unknown[];
  page: number;
  limit: number;
  selectedFields: string[];
  includedRelations: string[];
};

export type BuiltRecordQuery = {
  sql: string;
  values: unknown[];
  selectedFields: string[];
  includedRelations: string[];
};

export type RawDynamicRow = {
  id: string;
  status?: string;
  createdAt?: Date;
  updatedAt?: Date;
  data?: Record<string, unknown>;
  relations?: Record<string, unknown>;
};

