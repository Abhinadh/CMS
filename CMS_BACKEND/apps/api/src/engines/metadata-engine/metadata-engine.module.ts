import { Module } from '@nestjs/common';
import { CollectionsService } from './services/collections.service';
import { FieldsService } from './services/fields.service';
import { RelationshipsService } from './services/relationships.service';
import { ValidationsService } from './services/validations.service';
import { CollectionsController } from './controllers/collections.controller';
import { FieldsController } from './controllers/fields.controller';
import { RelationshipsController } from './controllers/relationships.controller';
import { ValidationsController } from './controllers/validations.controller';

@Module({
  controllers: [
    CollectionsController,
    FieldsController,
    RelationshipsController,
    ValidationsController,
  ],
  providers: [
    CollectionsService,
    FieldsService,
    RelationshipsService,
    ValidationsService,
  ],
  exports: [
    CollectionsService,
    FieldsService,
    RelationshipsService,
    ValidationsService,
  ],
})
export class MetadataEngineModule {}
