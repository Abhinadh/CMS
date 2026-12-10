import { Injectable, BadRequestException } from '@nestjs/common';
import { FieldType } from '../enums/field-type.enum';

@Injectable()
export class FormSchemaService {
  validateSchema(schema: any): boolean {
    if (!schema || typeof schema !== 'object') {
      throw new BadRequestException('Schema must be a valid JSON object.');
    }

    // Validate Layout (optional, but if present must be an object)
    if (schema.layout && typeof schema.layout !== 'object') {
      throw new BadRequestException('Layout in schema must be an object.');
    }

    // Validate Fields
    if (!schema.fields || !Array.isArray(schema.fields)) {
      throw new BadRequestException('Schema must contain a "fields" array.');
    }

    const fieldIds = new Set<string>();
    const fieldNames = new Set<string>();
    const optionIds = new Set<string>();

    for (const field of schema.fields) {
      if (!field || typeof field !== 'object') {
        throw new BadRequestException('Each field in schema must be an object.');
      }

      // Check unique id
      if (!field.id || typeof field.id !== 'string') {
        throw new BadRequestException('Each field must have a string "id".');
      }
      if (fieldIds.has(field.id)) {
        throw new BadRequestException(`Field ID "${field.id}" is not unique within the form.`);
      }
      fieldIds.add(field.id);

      // Check unique name
      if (!field.name || typeof field.name !== 'string') {
        throw new BadRequestException(`Field (ID: ${field.id}) must have a string "name".`);
      }
      if (fieldNames.has(field.name)) {
        throw new BadRequestException(`Field name "${field.name}" is not unique within the form.`);
      }
      fieldNames.add(field.name);

      // Check field label
      if (!field.label || typeof field.label !== 'string') {
        throw new BadRequestException(`Field (ID: ${field.id}) must have a string "label".`);
      }

      // Check field type is supported
      if (!field.type || !Object.values(FieldType).includes(field.type)) {
        throw new BadRequestException(`Field (ID: ${field.id}) has unsupported type "${field.type}".`);
      }

      // Validate Options for option-based fields
      const optionBasedTypes = ['SELECT', 'MULTI_SELECT', 'RADIO', 'CHECKBOX_GROUP'];
      if (optionBasedTypes.includes(field.type)) {
        if (!field.options || !Array.isArray(field.options) || field.options.length === 0) {
          throw new BadRequestException(`Field "${field.name}" of type "${field.type}" must have a non-empty options array.`);
        }

        for (const opt of field.options) {
          if (!opt || typeof opt !== 'object') {
            throw new BadRequestException(`Options for field "${field.name}" must be objects.`);
          }
          if (!opt.id || typeof opt.id !== 'string') {
            throw new BadRequestException(`Options for field "${field.name}" must contain a string "id".`);
          }
          if (optionIds.has(opt.id)) {
            throw new BadRequestException(`Option ID "${opt.id}" is not unique within the form.`);
          }
          optionIds.add(opt.id);

          if (!opt.label || typeof opt.label !== 'string') {
            throw new BadRequestException(`Options for field "${field.name}" must contain a string "label".`);
          }
          if (opt.value === undefined || opt.value === null) {
            throw new BadRequestException(`Options for field "${field.name}" must contain a "value".`);
          }
        }
      } else {
        // Non-option based types should not have options
        if (field.options) {
          throw new BadRequestException(`Field "${field.name}" of type "${field.type}" must not contain an options key.`);
        }
      }

      // Validate validation block if present
      if (field.validation && typeof field.validation !== 'object') {
        throw new BadRequestException(`Validation block for field "${field.name}" must be an object.`);
      }

      // Validate settings block if present
      if (field.settings && typeof field.settings !== 'object') {
        throw new BadRequestException(`Settings block for field "${field.name}" must be an object.`);
      }
    }

    return true;
  }
}
