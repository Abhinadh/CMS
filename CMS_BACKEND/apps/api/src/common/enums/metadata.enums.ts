export enum FieldType {
  TEXT = 'TEXT',
  TEXTAREA = 'TEXTAREA',
  NUMBER = 'NUMBER',
  BOOLEAN = 'BOOLEAN',
  DATE = 'DATE',
  DATETIME = 'DATETIME',
  EMAIL = 'EMAIL',
  PASSWORD = 'PASSWORD',
  JSON = 'JSON',
  RICH_TEXT = 'RICH_TEXT',
  SELECT = 'SELECT',
  MULTI_SELECT = 'MULTI_SELECT',
  UPLOAD = 'UPLOAD',
  RELATION = 'RELATION',
  ARRAY = 'ARRAY',
}

export enum RelationType {
  ONE_TO_ONE = 'ONE_TO_ONE',
  ONE_TO_MANY = 'ONE_TO_MANY',
  MANY_TO_ONE = 'MANY_TO_ONE',
  MANY_TO_MANY = 'MANY_TO_MANY',
}

export enum IndexType {
  NORMAL = 'NORMAL',
  UNIQUE = 'UNIQUE',
  COMPOSITE = 'COMPOSITE',
}

export enum ValidationType {
  REQUIRED = 'REQUIRED',
  MIN = 'MIN',
  MAX = 'MAX',
  REGEX = 'REGEX',
  EMAIL = 'EMAIL',
  UNIQUE = 'UNIQUE',
}
