import { Injectable, BadRequestException } from '@nestjs/common';
import { FieldMapperService } from './field-mapper.service';
import { IndexType, RelationType } from '../../../common/enums/metadata.enums';
import { validateCollectionTableName } from '../../metadata-engine/utils/identifier-validator';

@Injectable()
export class SqlGeneratorService {
  constructor(private readonly fieldMapper: FieldMapperService) {}

  sanitizeIdentifier(name: string): string {
    const regex = /^[a-z0-9_]+$/;
    if (!regex.test(name)) {
      throw new BadRequestException(`Identifier "${name}" is invalid. Only lowercase alphanumeric characters and underscores are allowed.`);
    }
    return name;
  }

  generateCreateTableSql(collection: any): string[] {
    validateCollectionTableName(collection.tableName);
    const tableName = this.sanitizeIdentifier(collection.tableName);
    const sqlStatements: string[] = [];

    const columnDefs: string[] = [
      'id UUID PRIMARY KEY DEFAULT gen_random_uuid()',
    ];

    if (collection.fields) {
      for (const field of collection.fields) {
        if (field.fieldName === 'id') continue;
        // RELATION fields are handled by generateRelationshipsSql (FK column).
        // Creating them here too would produce a duplicate column.
        if (field.fieldType === 'RELATION') continue;
        const colName = this.sanitizeIdentifier(field.fieldName);
        const colType = this.fieldMapper.mapField(field.fieldType);
        
        let colDef = `${colName} ${colType}`;
        if (field.required) {
          colDef += ' NOT NULL';
        }
        if (field.unique) {
          colDef += ' UNIQUE';
        }
        columnDefs.push(colDef);
      }
    }

    columnDefs.push(
      'created_by UUID',
      'updated_by UUID',
      'created_at TIMESTAMPTZ DEFAULT NOW()',
      'updated_at TIMESTAMPTZ DEFAULT NOW()',
      'deleted_at TIMESTAMPTZ',
      "status VARCHAR(20) DEFAULT 'ACTIVE'",
      'version INTEGER DEFAULT 1'
    );

    sqlStatements.push(`CREATE TABLE "${tableName}" (\n  ${columnDefs.join(',\n  ')}\n);`);

    if (collection.fields) {
      for (const field of collection.fields) {
        if (field.fieldName === 'id') continue;
        if (field.fieldType === 'RELATION') continue; // FK col indexed via relationship SQL
        
        const hasUniqueValidation = field.validations && field.validations.some((v: any) => v.validationType === 'UNIQUE');
        const colName = this.sanitizeIdentifier(field.fieldName);

        if (hasUniqueValidation && !field.unique) {
          sqlStatements.push(`CREATE UNIQUE INDEX "idx_${tableName}_${colName}_unique" ON "${tableName}"("${colName}") WHERE deleted_at IS NULL;`);
        }

        if (field.indexed && !field.unique && !hasUniqueValidation) {
          sqlStatements.push(`CREATE INDEX "idx_${tableName}_${colName}" ON "${tableName}"("${colName}");`);
        }
      }
    }

    if (collection.indexes) {
      for (const idx of collection.indexes) {
        const fieldsList = idx.fields as string[];
        const sanitizedFields = fieldsList.map(f => this.sanitizeIdentifier(f));
        const indexName = `idx_${tableName}_${sanitizedFields.join('_')}`;

        if (idx.indexType === IndexType.UNIQUE) {
          sqlStatements.push(`CREATE UNIQUE INDEX "${indexName}" ON "${tableName}"(${sanitizedFields.map(f => `"${f}"`).join(', ')});`);
        } else {
          sqlStatements.push(`CREATE INDEX "${indexName}" ON "${tableName}"(${sanitizedFields.map(f => `"${f}"`).join(', ')});`);
        }
      }
    }

    sqlStatements.push(`CREATE INDEX "idx_${tableName}_deleted_created" ON "${tableName}"(created_at DESC) WHERE deleted_at IS NULL;`);

    return sqlStatements;
  }

  generateRelationshipsSql(collection: any): string[] {
    validateCollectionTableName(collection.tableName);
    const sqlStatements: string[] = [];
    const sourceTable = this.sanitizeIdentifier(collection.tableName);

    if (collection.sourceRelationships) {
      for (const rel of collection.sourceRelationships) {
        validateCollectionTableName(rel.targetCollection.tableName);
        const targetTable = this.sanitizeIdentifier(rel.targetCollection.tableName);
        const relationName = this.sanitizeIdentifier(rel.relationName);

        if (rel.relationType === RelationType.MANY_TO_ONE || rel.relationType === RelationType.ONE_TO_ONE) {
          const fkCol = `${relationName}_id`;
          sqlStatements.push(`ALTER TABLE "${sourceTable}" ADD COLUMN IF NOT EXISTS "${fkCol}" UUID;`);
          sqlStatements.push(`ALTER TABLE "${sourceTable}" ADD CONSTRAINT "fk_${sourceTable}_${relationName}" FOREIGN KEY ("${fkCol}") REFERENCES "${targetTable}"(id) ON UPDATE CASCADE ON DELETE RESTRICT;`);
        } else if (rel.relationType === RelationType.ONE_TO_MANY) {
          const fkCol = `${sourceTable}_id`;
          sqlStatements.push(`ALTER TABLE "${targetTable}" ADD COLUMN IF NOT EXISTS "${fkCol}" UUID;`);
          sqlStatements.push(`ALTER TABLE "${targetTable}" ADD CONSTRAINT "fk_${targetTable}_${sourceTable}" FOREIGN KEY ("${fkCol}") REFERENCES "${sourceTable}"(id) ON UPDATE CASCADE ON DELETE RESTRICT;`);
        } else if (rel.relationType === RelationType.MANY_TO_MANY) {
          const joinTable = `_join_${sourceTable}_${targetTable}`;
          sqlStatements.push(`CREATE TABLE IF NOT EXISTS "${joinTable}" (
  source_id UUID NOT NULL REFERENCES "${sourceTable}"(id) ON UPDATE CASCADE ON DELETE CASCADE,
  target_id UUID NOT NULL REFERENCES "${targetTable}"(id) ON UPDATE CASCADE ON DELETE CASCADE,
  PRIMARY KEY (source_id, target_id)
);`);
        }
      }
    }

    return sqlStatements;
  }

  generateDropTableSql(collection: any): string[] {
    validateCollectionTableName(collection.tableName);
    const tableName = this.sanitizeIdentifier(collection.tableName);
    const sqlStatements: string[] = [];

    sqlStatements.push(`DROP TABLE IF EXISTS "${tableName}" CASCADE;`);

    if (collection.sourceRelationships) {
      for (const rel of collection.sourceRelationships) {
        if (rel.relationType === RelationType.MANY_TO_MANY) {
          validateCollectionTableName(rel.targetCollection.tableName);
          const targetTable = this.sanitizeIdentifier(rel.targetCollection.tableName);
          sqlStatements.push(`DROP TABLE IF EXISTS "_join_${tableName}_${targetTable}" CASCADE;`);
        }
      }
    }

    return sqlStatements;
  }
}
