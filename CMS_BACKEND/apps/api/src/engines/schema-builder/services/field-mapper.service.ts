import { Injectable } from '@nestjs/common';
import { FieldType } from '../../../common/enums/metadata.enums';

@Injectable()
export class FieldMapperService {
  mapField(type: FieldType): string {
    switch (type) {
      case FieldType.TEXT:
      case FieldType.TEXTAREA:
      case FieldType.RICH_TEXT:
      case FieldType.UPLOAD:
        return 'TEXT';
      case FieldType.NUMBER:
        return 'NUMERIC';
      case FieldType.BOOLEAN:
        return 'BOOLEAN';
      case FieldType.DATE:
        return 'DATE';
      case FieldType.DATETIME:
        return 'TIMESTAMPTZ';
      case FieldType.EMAIL:
      case FieldType.PASSWORD:
      case FieldType.SELECT:
        return 'VARCHAR(255)';
      case FieldType.JSON:
      case FieldType.MULTI_SELECT:
        return 'JSONB';
      case FieldType.RELATION:
        return 'UUID';
      case FieldType.ARRAY:
        return 'TEXT[]';
      default:
        return 'TEXT';
    }
  }
}
