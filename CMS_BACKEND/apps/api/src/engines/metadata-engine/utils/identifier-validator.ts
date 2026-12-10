import { BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';

/**
 * Allowed identifier pattern: lowercase letters, digits, and underscores only.
 * Matches PostgreSQL column/table naming best-practice.
 */
export const IDENTIFIER_REGEX = /^[a-z0-9_]+$/;

// Prisma's mapped table names are the CMS's own tables, not dynamic collections.
const RESERVED_TABLE_NAMES = new Set([
  '_prisma_migrations',
  ...Prisma.dmmf.datamodel.models.map((model) => (model.dbName || model.name).toLowerCase()),
]);

export function validateCollectionTableName(value: string): void {
  validateIdentifier(value, 'tableName');
  if (RESERVED_TABLE_NAMES.has(value)) {
    throw new BadRequestException(`"${value}" is a reserved system table name.`);
  }
}

/**
 * System-managed column names that cannot be used as field names.
 * Includes both snake_case (DB) and camelCase (common user typos) variants.
 */
export const RESERVED_COLUMN_NAMES = new Set([
  'id',
  'created_at',
  'updated_at',
  'deleted_at',
  'created_by',
  'updated_by',
  'status',
  'version',
  // camelCase variants
  'createdAt',
  'updatedAt',
  'deletedAt',
  'createdBy',
  'updatedBy',
]);

/**
 * Validates that an identifier only contains lowercase letters, digits, and underscores.
 * Throws BadRequestException with a clear message on failure.
 */
export function validateIdentifier(value: string, label: string): void {
  if (!value || !IDENTIFIER_REGEX.test(value)) {
    throw new BadRequestException(
      `Invalid ${label} "${value}". Only lowercase letters (a-z), digits (0-9), and underscores (_) are allowed.`,
    );
  }
}

/**
 * Validates that a name is not a reserved system column name.
 * Throws BadRequestException with a clear message on failure.
 */
export function validateNotReserved(value: string, label: string): void {
  if (RESERVED_COLUMN_NAMES.has(value)) {
    throw new BadRequestException(
      `"${value}" is a reserved system column name and cannot be used as a ${label}. ` +
        `Reserved names: ${[...RESERVED_COLUMN_NAMES].join(', ')}.`,
    );
  }
}
