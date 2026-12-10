type PopulateQueryHelpers = {
  getCollectionById: (id: string) => Promise<any>;
  sanitizeIdentifier: (name: string) => string;
  getQueryableColumns: (collection: any) => Map<string, any>;
  parseFilterKey: (key: string) => { fieldName: string; operator: any };
  buildFilterClause: (column: any, operator: any, value: any, values: any[]) => string | null;
  quoteIdentifier: (name: string) => string;
};

export async function buildPopulateSelect(
  collection: any,
  table: string,
  relationsToInclude: string[],
  values: any[],
  childFiltersMap: Map<string, Record<string, any>>,
  helpers: PopulateQueryHelpers,
): Promise<string> {
  let selectFieldsSql = '*';
  if (relationsToInclude.length > 0) {
    const relationSubqueries: string[] = [];

    for (const relationName of relationsToInclude) {
      helpers.sanitizeIdentifier(relationName);
      let childCollection: any = null;
      let isArrayRelation = false;
      let joinConditionSql = '';

      // Case 1: Look in source relationships
      const sourceRel = collection.sourceRelationships?.find(
        (r: any) => helpers.sanitizeIdentifier(r.relationName) === relationName
      );
      if (sourceRel) {
        childCollection = await helpers.getCollectionById(sourceRel.targetCollectionId);
        const childTable = helpers.sanitizeIdentifier(childCollection.tableName);

        if (['MANY_TO_ONE', 'ONE_TO_ONE'].includes(sourceRel.relationType)) {
          isArrayRelation = false;
          joinConditionSql = `s.id = "${table}"."${relationName}_id"`;
        } else if (sourceRel.relationType === 'ONE_TO_MANY') {
          isArrayRelation = true;
          joinConditionSql = `s."${table}_id" = "${table}".id`;
        } else if (sourceRel.relationType === 'MANY_TO_MANY') {
          isArrayRelation = true;
          const joinTable = `_join_${table}_${childTable}`;
          joinConditionSql = `s.id IN (SELECT target_id FROM "${joinTable}" WHERE source_id = "${table}".id)`;
        }
      }

      // Case 2: Look in target relationships
      if (!childCollection) {
        const targetRel = collection.targetRelationships?.find(
          (r: any) => helpers.sanitizeIdentifier(r.relationName) === relationName
        );
        if (targetRel) {
          childCollection = await helpers.getCollectionById(targetRel.sourceCollectionId);
          const childTable = helpers.sanitizeIdentifier(childCollection.tableName);

          if (targetRel.relationType === 'ONE_TO_MANY') {
            isArrayRelation = false;
            joinConditionSql = `s.id = "${table}"."${relationName}_id"`;
          } else if (['MANY_TO_ONE', 'ONE_TO_ONE'].includes(targetRel.relationType)) {
            isArrayRelation = true;
            joinConditionSql = `s."${relationName}_id" = "${table}".id`;
          } else if (targetRel.relationType === 'MANY_TO_MANY') {
            isArrayRelation = true;
            const joinTable = `_join_${childTable}_${table}`;
            joinConditionSql = `s.id IN (SELECT source_id FROM "${joinTable}" WHERE target_id = "${table}".id)`;
          }
        }
      }

      if (childCollection) {
        const childTable = helpers.sanitizeIdentifier(childCollection.tableName);
        const childColumnsSql = [
          "'id', s.id",
          "'created_at', s.created_at",
          "'updated_at', s.updated_at",
          "'status', s.status",
          ...childCollection.fields.map(
            (f: any) => `'${f.fieldName}', s."${helpers.sanitizeIdentifier(f.fieldName)}"`
          ),
        ].join(', ');

        const childWhereClauses = ['s.deleted_at IS NULL', joinConditionSql];
        const childFilters = childFiltersMap.get(relationName) || {};
        const childQueryableColumns = helpers.getQueryableColumns(childCollection);

        for (const childKey of Object.keys(childFilters)) {
          const { fieldName: childFieldName, operator: childOperator } = helpers.parseFilterKey(childKey);
          const childColumn = childQueryableColumns.get(childFieldName);

          if (childColumn) {
            const clause = helpers.buildFilterClause(childColumn, childOperator, childFilters[childKey], values);
            if (clause) {
              const namespacedClause = clause.replace(
                helpers.quoteIdentifier(childColumn.columnName),
                `s.${helpers.quoteIdentifier(childColumn.columnName)}`
              );
              childWhereClauses.push(namespacedClause);
            }
          }
        }

        let subquery = '';
        if (isArrayRelation) {
          subquery = `(
            SELECT COALESCE(
              jsonb_agg(jsonb_build_object(${childColumnsSql})),
              '[]'::jsonb
            )
            FROM "${childTable}" s
            WHERE ${childWhereClauses.join(' AND ')}
          ) AS "${relationName}"`;
        } else {
          subquery = `(
            SELECT jsonb_build_object(${childColumnsSql})
            FROM "${childTable}" s
            WHERE ${childWhereClauses.join(' AND ')}
          ) AS "${relationName}"`;
        }
        relationSubqueries.push(subquery);
      }
    }

    if (relationSubqueries.length > 0) {
      selectFieldsSql = `"${table}".*, ${relationSubqueries.join(', ')}`;
    }
  }
  return selectFieldsSql;
}
