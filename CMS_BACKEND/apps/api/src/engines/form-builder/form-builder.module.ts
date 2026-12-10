import { Module } from '@nestjs/common';
import { FormsController } from './controllers/forms.controller';
import { FormsService } from './services/forms.service';
import { FormSchemaService } from './services/form-schema.service';
import { FormsRepository } from './repositories/forms.repository';

@Module({
  controllers: [
    FormsController,
  ],
  providers: [
    FormsService,
    FormSchemaService,
    FormsRepository,
  ],
  exports: [
    FormsService,
    FormSchemaService,
  ],
})
export class FormBuilderModule {}
