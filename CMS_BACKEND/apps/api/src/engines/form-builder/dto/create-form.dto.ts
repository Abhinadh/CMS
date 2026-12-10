import { IsString, IsNotEmpty, IsOptional, IsEnum, IsObject, Matches } from 'class-validator';
import { Status } from '@prisma/client';

const SLUG_PATTERN = /^[a-z0-9_]+$/;
const SLUG_MESSAGE = 'Only lowercase letters (a-z), digits (0-9), and underscores (_) are allowed.';

export class CreateFormDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  @Matches(SLUG_PATTERN, { message: `slug: ${SLUG_MESSAGE}` })
  slug: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsObject()
  @IsNotEmpty()
  schema: any;

  @IsEnum(Status)
  @IsOptional()
  status?: Status;
}
