import { IsString, IsNotEmpty, IsOptional, IsEnum, IsUUID } from 'class-validator';
import { Status } from '@prisma/client';
import { RelationType } from '../../../common/enums/metadata.enums';

export class CreateRelationshipDto {
  @IsUUID('loose' as any)
  @IsNotEmpty()
  sourceCollectionId: string;

  @IsUUID('loose' as any)
  @IsNotEmpty()
  targetCollectionId: string;

  @IsEnum(RelationType)
  @IsNotEmpty()
  relationType: RelationType;

  @IsString()
  @IsNotEmpty()
  relationName: string;

  @IsEnum(Status)
  @IsOptional()
  status?: Status;
}
