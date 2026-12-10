import { IsString, IsOptional, IsEnum, IsObject, IsInt, IsNotEmpty, Matches } from 'class-validator';
import { Status } from '@prisma/client';

const SLUG_PATTERN = /^[a-z0-9_]+$/;
const SLUG_MESSAGE = 'Only lowercase letters (a-z), digits (0-9), and underscores (_) are allowed.';

export class UpdateFormDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  @Matches(SLUG_PATTERN, { message: `slug: ${SLUG_MESSAGE}` })
  slug?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsObject()
  @IsOptional()
  schema?: any;

  @IsEnum(Status)
  @IsOptional()
  status?: Status;

  @IsInt()
  @IsNotEmpty()
  version: number;
}
