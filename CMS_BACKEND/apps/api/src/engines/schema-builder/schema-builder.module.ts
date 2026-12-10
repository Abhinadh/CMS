import { Module } from '@nestjs/common';
import { FieldMapperService } from './services/field-mapper.service';
import { SqlGeneratorService } from './services/sql-generator.service';
import { MigrationService } from './services/migration.service';
import { SchemaBuilderService } from './services/schema-builder.service';
import { SchemaBuilderController } from './controllers/schema-builder.controller';

@Module({
  controllers: [SchemaBuilderController],
  providers: [
    FieldMapperService,
    SqlGeneratorService,
    MigrationService,
    SchemaBuilderService,
  ],
  exports: [
    FieldMapperService,
    SqlGeneratorService,
    MigrationService,
    SchemaBuilderService,
  ],
})
export class SchemaBuilderModule {}
