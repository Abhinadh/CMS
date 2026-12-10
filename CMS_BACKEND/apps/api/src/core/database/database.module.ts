import { Global, Module } from '@nestjs/common';
import { PrismaService } from '../../shared/prisma.service';
import { ResponseService } from '../../shared/response.service';

@Global()
@Module({
  providers: [PrismaService, ResponseService],
  exports: [PrismaService, ResponseService],
})
export class DatabaseModule {}
