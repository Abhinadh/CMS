import { IsString, IsNotEmpty, IsOptional, IsEnum, IsBoolean, IsInt } from 'class-validator';
import { Status } from '@prisma/client';
import { FieldType } from '../../../common/enums/metadata.enums';

export class CreateFieldDto {
  @IsString()
  @IsNotEmpty()
  fieldName: string;

  @IsString()
  @IsNotEmpty()
  displayName: string;

  @IsEnum(FieldType)
  @IsNotEmpty()
  fieldType: FieldType;

  @IsString()
  @IsOptional()
  description?: string;

  @IsBoolean()
  @IsOptional()
  required?: boolean;

  @IsBoolean()
  @IsOptional()
  unique?: boolean;

  @IsBoolean()
  @IsOptional()
  indexed?: boolean;

  @IsOptional()
  defaultValue?: any;

  @IsOptional()
  settings?: any;

  @IsEnum(Status)
  @IsOptional()
  status?: Status;
}

export class UpdateFieldDto {
  @IsString()
  @IsOptional()
  fieldName?: string;

  @IsString()
  @IsOptional()
  displayName?: string;

  @IsEnum(FieldType)
  @IsOptional()
  fieldType?: FieldType;

  @IsString()
  @IsOptional()
  description?: string;

  @IsBoolean()
  @IsOptional()
  required?: boolean;

  @IsBoolean()
  @IsOptional()
  unique?: boolean;

  @IsBoolean()
  @IsOptional()
  indexed?: boolean;

  @IsOptional()
  defaultValue?: any;

  @IsOptional()
  settings?: any;

  @IsEnum(Status)
  @IsOptional()
  status?: Status;

  @IsInt()
  @IsNotEmpty()
  version: number;
}
