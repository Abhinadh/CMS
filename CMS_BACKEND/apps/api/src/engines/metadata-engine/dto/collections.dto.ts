import { IsString, IsNotEmpty, IsOptional, IsEnum, IsInt, IsArray, Matches } from 'class-validator';
import { Status } from '@prisma/client';
import { IndexType } from '../../../common/enums/metadata.enums';

const IDENTIFIER_PATTERN = /^[a-z0-9_]+$/;
const IDENTIFIER_MESSAGE = 'Only lowercase letters (a-z), digits (0-9), and underscores (_) are allowed.';

export class CreateCollectionDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  @Matches(IDENTIFIER_PATTERN, { message: `slug: ${IDENTIFIER_MESSAGE}` })
  slug: string;

  @IsString()
  @IsNotEmpty()
  @Matches(IDENTIFIER_PATTERN, { message: `tableName: ${IDENTIFIER_MESSAGE}` })
  tableName: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  icon?: string;

  // status is intentionally not accepted from client — service forces PENDING
  @IsEnum(Status)
  @IsOptional()
  status?: Status;
}

export class UpdateCollectionDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  @Matches(IDENTIFIER_PATTERN, { message: `slug: ${IDENTIFIER_MESSAGE}` })
  slug?: string;

  @IsString()
  @IsOptional()
  @Matches(IDENTIFIER_PATTERN, { message: `tableName: ${IDENTIFIER_MESSAGE}` })
  tableName?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  icon?: string;

  @IsEnum(Status)
  @IsOptional()
  status?: Status;

  @IsInt()
  @IsNotEmpty()
  version: number;
}

export class CreateIndexDto {
  @IsArray()
  @IsNotEmpty()
  fields: string[];

  @IsEnum(IndexType)
  @IsNotEmpty()
  indexType: IndexType;
}
