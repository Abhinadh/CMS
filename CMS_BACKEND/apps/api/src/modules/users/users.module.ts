import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { UserRepository } from './repositories/user.repository';
import { UserCacheService } from './services/user-cache.service';

@Module({
  controllers: [UsersController],
  providers: [UsersService, UserRepository, UserCacheService],
  exports: [UsersService, UserRepository, UserCacheService],
})
export class UsersModule {}
