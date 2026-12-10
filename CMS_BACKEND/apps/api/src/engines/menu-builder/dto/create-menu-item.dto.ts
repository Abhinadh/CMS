import { IsString, IsNotEmpty, IsOptional, IsEnum, IsBoolean, IsInt, IsUUID } from 'class-validator';
import { MenuStatus } from '@prisma/client';

export class CreateMenuItemDto {
  @IsUUID()
  @IsOptional()
  parentId?: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  route: string;

  @IsString()
  @IsOptional()
  icon?: string;

  @IsString()
  @IsOptional()
  moduleSlug?: string;

  @IsString()
  @IsOptional()
  permissionCode?: string;

  @IsString()
  @IsOptional()
  featureFlag?: string;

  @IsInt()
  @IsOptional()
  sortOrder?: number;

  @IsBoolean()
  @IsOptional()
  isVisible?: boolean;

  @IsBoolean()
  @IsOptional()
  isExternal?: boolean;

  @IsString()
  @IsOptional()
  externalUrl?: string;

  @IsEnum(MenuStatus)
  @IsOptional()
  status?: MenuStatus;
}
