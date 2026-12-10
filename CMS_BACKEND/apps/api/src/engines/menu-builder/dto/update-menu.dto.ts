import { IsString, IsNotEmpty, IsOptional, IsEnum, IsBoolean, IsInt, Matches } from 'class-validator';
import { MenuType, MenuStatus } from '@prisma/client';

const SLUG_PATTERN = /^[a-z0-9_]+$/;
const SLUG_MESSAGE = 'Only lowercase letters (a-z), digits (0-9), and underscores (_) are allowed.';

export class UpdateMenuDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  @Matches(SLUG_PATTERN, { message: `slug: ${SLUG_MESSAGE}` })
  slug?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(MenuType)
  @IsOptional()
  menuType?: MenuType;

  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;

  @IsEnum(MenuStatus)
  @IsOptional()
  status?: MenuStatus;

  @IsInt()
  @IsNotEmpty()
  version: number;
}
