import { IsString, IsNotEmpty, IsOptional, IsEnum } from 'class-validator';
import { ValidationType } from '../../../common/enums/metadata.enums';

export class CreateValidationDto {
  @IsEnum(ValidationType)
  @IsNotEmpty()
  validationType: ValidationType;

  @IsNotEmpty()
  validationValue: any;

  @IsString()
  @IsOptional()
  message?: string;
}
