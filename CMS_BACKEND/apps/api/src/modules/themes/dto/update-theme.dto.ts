import { IsString, IsBoolean, IsOptional, IsObject } from 'class-validator';

export class UpdateThemeDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  primaryColor?: string;

  @IsString()
  @IsOptional()
  radius?: string;

  @IsString()
  @IsOptional()
  borderWidth?: string;

  @IsString()
  @IsOptional()
  fontFamily?: string;

  @IsString()
  @IsOptional()
  shadowPreset?: string;

  @IsString()
  @IsOptional()
  transitionSpeed?: string;

  @IsObject()
  @IsOptional()
  config?: Record<string, any>;

  @IsBoolean()
  @IsOptional()
  isPublished?: boolean;
}
