import { Module } from '@nestjs/common';
import { UploadsController } from './uploads.controller';
import { UploadsService } from './uploads.service';
import { ResponseService } from '../../shared/response.service';

@Module({
  controllers: [UploadsController],
  providers: [UploadsService, ResponseService],
  exports: [UploadsService],
})
export class UploadsModule {}
