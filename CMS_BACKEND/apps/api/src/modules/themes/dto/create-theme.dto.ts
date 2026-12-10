import { IsString, IsNotEmpty, IsBoolean, IsOptional, IsObject } from 'class-validator';

export class CreateThemeDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  primaryColor: string;

  @IsString()
  @IsNotEmpty()
  radius: string;

  @IsString()
  @IsNotEmpty()
  borderWidth: string;

  @IsString()
  @IsNotEmpty()
  fontFamily: string;

  @IsString()
  @IsNotEmpty()
  shadowPreset: string;

  @IsString()
  @IsNotEmpty()
  transitionSpeed: string;

  @IsObject()
  @IsNotEmpty()
  config: Record<string, any>;

  @IsBoolean()
  @IsOptional()
  isPublished?: boolean;
}
