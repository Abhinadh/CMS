import { Module } from '@nestjs/common';
import { DynamicContentService } from './services/dynamic-content.service';
import { DynamicContentController } from './controllers/dynamic-content.controller';
import { DynamicContentResolver } from './resolvers/dynamic-content.resolver';

@Module({
  controllers: [DynamicContentController],
  providers: [DynamicContentService, DynamicContentResolver],
  exports: [DynamicContentService],
})
export class DynamicContentModule {}
