import { BadRequestException } from '@nestjs/common';
import { GraphQLSQLBuilder } from './sql-builder';
import { DynamicCollectionMetadata } from './graphql-engine.types';

const uuid = '11111111-1111-4111-8111-111111111111';

const stockCollection: DynamicCollectionMetadata = {
  id: 'stock',
  slug: 'stock_details',
  tableName: 'stock_details',
  fields: [
    { fieldName: 'stocklevel', fieldType: 'NUMBER' },
    { fieldName: 'warehouse_name', fieldType: 'TEXT' },
    { fieldName: 'available_from', fieldType: 'DATE' },
  ],
};

const productCollection: DynamicCollectionMetadata = {
  id: 'products',
  slug: 'productsss',
  tableName: 'productsss',
  fields: [
    { fieldName: 'name_pd', fieldType: 'TEXT' },
    { fieldName: 'description', fieldType: 'TEXTAREA' },
    { fieldName: 'pices_p', fieldType: 'NUMBER' },
    { fieldName: 'is_active', fieldType: 'BOOLEAN' },
    { fieldName: 'launch_date', fieldType: 'DATE' },
    { fieldName: 'published_at', fieldType: 'DATETIME' },
    { fieldName: 'contact_email', fieldType: 'EMAIL' },
    { fieldName: 'secret_code', fieldType: 'PASSWORD' },
    { fieldName: 'metadata', fieldType: 'JSON' },
    { fieldName: 'body', fieldType: 'RICH_TEXT' },
    { fieldName: 'category', fieldType: 'SELECT' },
    { fieldName: 'tags', fieldType: 'MULTI_SELECT' },
    { fieldName: 'image_url', fieldType: 'UPLOAD' },
    { fieldName: 'product_number_id', fieldType: 'RELATION' },
  ],
  sourceRelationships: [
    {
      relationName: 'product_number',
      relationType: 'MANY_TO_ONE',
      sourceCollectionId: 'products',
      targetCollectionId: 'stock',
      targetCollection: stockCollection,
    },
  ],
};

const withSourceRelation = (
  relationType: 'ONE_TO_ONE' | 'ONE_TO_MANY' | 'MANY_TO_ONE' | 'MANY_TO_MANY',
): DynamicCollectionMetadata => ({
  ...productCollection,
  sourceRelationships: [
    {
      relationName: `rel_${relationType.toLowerCase()}`,
      relationType,
      sourceCollectionId: 'products',
      targetCollectionId: 'stock',
      targetCollection: stockCollection,
    },
  ],
});

const normalizeSql = (sql: string) => sql.replace(/\s+/g, ' ').trim();

describe('GraphQLSQLBuilder', () => {
  let builder: GraphQLSQLBuilder;

  beforeEach(() => {
    builder = new GraphQLSQLBuilder();
  });

  describe('field selection', () => {
    it('selects all CMS field types when fields are not provided', () => {
      const query = builder.buildListQuery(productCollection);
      const sql = normalizeSql(query.itemsSql);

      [
        'name_pd',
        'description',
        'pices_p',
        'is_active',
        'launch_date',
        'published_at',
        'contact_email',
        'secret_code',
        'metadata',
        'body',
        'category',
        'tags',
        'image_url',
        'product_number_id',
      ].forEach((field) => {
        expect(query.selectedFields).toContain(field);
        expect(sql).toContain(`'${field}', t."${field}"`);
      });
    });

    it('selects only requested root fields at SQL level', () => {
      const query = builder.buildListQuery(productCollection, {}, ['name_pd', 'pices_p']);
      const sql = normalizeSql(query.itemsSql);

      expect(query.selectedFields).toEqual(['name_pd', 'pices_p']);
      expect(sql).toContain(`jsonb_build_object('name_pd', t."name_pd", 'pices_p', t."pices_p") AS "data"`);
      expect(sql).not.toContain(`'description', t."description"`);
    });

    it('handles a large field list without falling back to SELECT star', () => {
      const largeCollection: DynamicCollectionMetadata = {
        ...productCollection,
        fields: Array.from({ length: 75 }, (_, index) => ({
          fieldName: `field_${index}`,
          fieldType: 'TEXT',
        })),
        sourceRelationships: [],
      };
      const fields = largeCollection.fields.map((field) => field.fieldName);
      const query = builder.buildListQuery(largeCollection, {}, fields);

      expect(query.selectedFields).toHaveLength(75);
      expect(normalizeSql(query.itemsSql)).not.toContain('SELECT *');
      expect(normalizeSql(query.itemsSql)).toContain(`'field_74', t."field_74"`);
    });
  });

  describe('filters, search, pagination, and sorting', () => {
    it('builds search, exact, contains, range, in, null, pagination, and sort clauses', () => {
      const query = builder.buildListQuery(
        productCollection,
        {
          q: 'Laptop',
          status: 'ACTIVE',
          name_pd_contains: 'Pro',
          pices_p_gt: 5,
          launch_date_between: '2026-01-01,2026-12-31',
          category_in: 'computer,electronics',
          updated_at_is_null: false,
          sort: 'pices_p',
          order: 'asc',
        },
        ['name_pd', 'pices_p'],
        2,
        25,
      );
      const sql = normalizeSql(query.itemsSql);

      expect(sql).toContain(`t."deleted_at" IS NULL`);
      expect(sql).toContain(`t."name_pd" ILIKE $1 ESCAPE '\\'`);
      expect(sql).toContain(`t."status" = $2`);
      expect(sql).toContain(`t."name_pd" ILIKE $3 ESCAPE '\\'`);
      expect(sql).toContain(`t."pices_p" > $4::numeric`);
      expect(sql).toContain(`t."launch_date" BETWEEN $5::date AND $6::date`);
      expect(sql).toContain(`t."category" IN ($7, $8)`);
      expect(sql).toContain(`t."updated_at" IS NOT NULL`);
      expect(sql).toContain(`ORDER BY t."pices_p" ASC LIMIT $9 OFFSET $10`);
      expect(query.values).toEqual([
        '%Laptop%',
        'ACTIVE',
        '%Pro%',
        5,
        '2026-01-01',
        '2026-12-31',
        'computer',
        'electronics',
        25,
        25,
      ]);
      expect(query.countValues).toEqual([
        '%Laptop%',
        'ACTIVE',
        '%Pro%',
        5,
        '2026-01-01',
        '2026-12-31',
        'computer',
        'electronics',
      ]);
    });

    it('caps limit at 100 and normalizes invalid page below 1', () => {
      const query = builder.buildListQuery(productCollection, {}, ['name_pd'], -5, 500);

      expect(query.page).toBe(1);
      expect(query.limit).toBe(100);
      expect(query.values.slice(-2)).toEqual([100, 0]);
    });
  });

  describe('relation fetching', () => {
    it('selects only requested relation fields and keeps empty relations as JSON object', () => {
      const query = builder.buildListQuery(
        productCollection,
        { include: 'product_number', 'product_number.stocklevel_gt': 0 },
        ['name_pd', 'product_number.stocklevel'],
      );
      const sql = normalizeSql(query.itemsSql);

      expect(query.includedRelations).toEqual(['product_number']);
      expect(query.selectedFields).toEqual(['name_pd', 'product_number.stocklevel']);
      expect(sql).toContain(`'name_pd', t."name_pd"`);
      expect(sql).toContain(`'product_number', COALESCE`);
      expect(sql).toContain(`'stocklevel', r0."stocklevel"`);
      expect(sql).toContain(`r0."deleted_at" IS NULL`);
      expect(sql).toContain(`r0."id" = t."product_number_id"`);
      expect(sql).toContain(`r0."stocklevel" > $1::numeric`);
      expect(query.values).toEqual([0, 50, 0]);
    });

    it.each([
      ['MANY_TO_ONE', `r0."id" = t."rel_many_to_one_id"`],
      ['ONE_TO_ONE', `r0."id" = t."rel_one_to_one_id"`],
      ['ONE_TO_MANY', `r0."productsss_id" = t."id"`],
      ['MANY_TO_MANY', `SELECT target_id FROM "_join_productsss_stock_details" WHERE source_id = t."id"`],
    ] as const)('builds source %s relation join SQL', (relationType, expectedJoin) => {
      const relationName = `rel_${relationType.toLowerCase()}`;
      const query = builder.buildListQuery(
        withSourceRelation(relationType),
        { include: relationName },
        [`${relationName}.stocklevel`],
      );

      expect(normalizeSql(query.itemsSql)).toContain(expectedJoin);
    });

    it('returns an empty relations object when no relation is included', () => {
      const query = builder.buildListQuery(productCollection, {}, ['name_pd']);

      expect(normalizeSql(query.itemsSql)).toContain(`'{}'::jsonb AS "relations"`);
      expect(query.includedRelations).toEqual([]);
    });
  });

  describe('single record query', () => {
    it('builds selected-field SQL for one record with relation include', () => {
      const query = builder.buildRecordQuery(
        productCollection,
        uuid,
        { include: 'product_number' },
        ['name_pd', 'product_number.stocklevel'],
      );
      const sql = normalizeSql(query.sql);

      expect(sql).toContain(`WHERE t."id" = $1::uuid AND t."deleted_at" IS NULL LIMIT 1`);
      expect(sql).toContain(`'name_pd', t."name_pd"`);
      expect(sql).toContain(`'stocklevel', r0."stocklevel"`);
      expect(query.values).toEqual([uuid]);
    });
  });

  describe('validation failures', () => {
    it('throws for unknown selected root fields', () => {
      expect(() => builder.buildListQuery(productCollection, {}, ['missing_field'])).toThrow(BadRequestException);
    });

    it('throws for unknown relation fields', () => {
      expect(() => builder.buildListQuery(
        productCollection,
        { include: 'product_number' },
        ['product_number.missing_field'],
      )).toThrow(BadRequestException);
    });

    it('throws for unknown filters', () => {
      expect(() => builder.buildListQuery(productCollection, { missing_filter: 'x' })).toThrow(BadRequestException);
    });

    it('throws for invalid sort fields', () => {
      expect(() => builder.buildListQuery(productCollection, { sort: 'missing_sort' })).toThrow(BadRequestException);
    });

    it('throws for invalid identifier input', () => {
      expect(() => builder.buildListQuery(productCollection, {}, ['bad-field'])).toThrow(BadRequestException);
    });

    it('throws when text filters are used on non-text fields', () => {
      expect(() => builder.buildListQuery(productCollection, { pices_p_contains: '10' })).toThrow(BadRequestException);
    });

    it('throws when comparison filters are used on non-comparable fields', () => {
      expect(() => builder.buildListQuery(productCollection, { name_pd_gt: 'Laptop' })).toThrow(BadRequestException);
    });

    it('throws for invalid UUID relation filters', () => {
      expect(() => builder.buildListQuery(productCollection, { product_number_id: 'not-a-uuid' })).toThrow(BadRequestException);
    });

    it('throws for invalid record IDs', () => {
      expect(() => builder.buildRecordQuery(productCollection, 'bad-id')).toThrow(BadRequestException);
    });
  });
});

