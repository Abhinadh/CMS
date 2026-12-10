import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { DatabaseModule } from './core/database/database.module';
import { CacheModule } from './core/cache/cache.module';
import { AuthModule } from './core/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { RolesModule } from './modules/roles/roles.module';
import { PermissionsModule } from './modules/permissions/permissions.module';
import { SettingsModule } from './modules/settings/settings.module';
import { PreferencesModule } from './modules/preferences/preferences.module';
import { NavigationModule } from './modules/navigation/navigation.module';
import { AuditModule } from './core/audit/audit.module';
import { ActivityModule } from './core/activity/activity.module';
import { NotificationsModule } from './core/notifications/notifications.module';
import { FeatureFlagsModule } from './core/feature-flags/feature-flags.module';
import { SystemModule } from './core/system/system.module';
import { MailController } from './core/mail/mail.controller';
import { MetadataEngineModule } from './engines/metadata-engine/metadata-engine.module';
import { SchemaBuilderModule } from './engines/schema-builder/schema-builder.module';
import { DynamicContentModule } from './engines/dynamic-content/dynamic-content.module';
import { MenuBuilderModule } from './engines/menu-builder/menu-builder.module';
import { FormBuilderModule } from './engines/form-builder/form-builder.module';
import { ThemesModule } from './modules/themes/themes.module';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
import { GraphQLEngineModule } from './graphql-engine/graphql-engine.module';
import { UploadsModule } from './modules/uploads/uploads.module';
import { HealthModule } from './core/health/health.module';
import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';
import { GraphqlThrottlerGuard } from './common/guards/graphql-throttler.guard';
import type { Request, Response } from 'express';


@Module({
  imports: [
    ThrottlerModule.forRoot((() => {
      const redisUrl = process.env.REDIS_URL?.trim();
      if (process.env.NODE_ENV === 'production' && !redisUrl) {
        throw new Error('REDIS_URL must be configured in production; in-memory rate limiting is not permitted.');
      }
      if (!redisUrl) {
        console.warn('[Security] REDIS_URL is not set; API rate limits are process-local for development only.');
      }

      return {
        throttlers: [{ ttl: 60000, limit: 100 }],
        ...(redisUrl
          ? {
              storage: new ThrottlerStorageRedisService(redisUrl, {
                enableOfflineQueue: false,
                maxRetriesPerRequest: 1,
                retryStrategy: (attempt) => attempt > 10 ? null : Math.min(attempt * 250, 2000),
              }),
            }
          : {}),
      };
    })()),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      context: ({ req, res }: { req: Request; res: Response }) => ({ req, res }),
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      playground: process.env.NODE_ENV !== 'production',
      formatError: (error) => ({
        message: error.message,
        code: error.extensions?.code || 'INTERNAL_SERVER_ERROR',
        path: error.path,
      }),
    }),
    DatabaseModule,
    CacheModule,
    AuthModule,
    UsersModule,
    RolesModule,
    PermissionsModule,
    SettingsModule,
    PreferencesModule,
    NavigationModule,
    AuditModule,
    ActivityModule,
    NotificationsModule,
    FeatureFlagsModule,
    SystemModule,
    MetadataEngineModule,
    SchemaBuilderModule,
    DynamicContentModule,
    MenuBuilderModule,
    FormBuilderModule,
    ThemesModule,
    GraphQLEngineModule,
    UploadsModule,
    HealthModule,
  ],
  controllers: [MailController],
  providers: [{ provide: APP_GUARD, useClass: GraphqlThrottlerGuard }],
})
export class AppModule {}
