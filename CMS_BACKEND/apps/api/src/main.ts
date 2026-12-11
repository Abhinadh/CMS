import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { PrismaService } from './shared/prisma.service';
import { StructuredLoggerService } from './common/logger/structured-logger.service';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { terminateOnFatalError } from './common/fatal-process-error';

const logger = new StructuredLoggerService();

process.on('unhandledRejection', (reason) => {
  terminateOnFatalError(logger, 'Unhandled Promise Rejection', reason);
});
process.on('uncaughtException', (error) => {
  terminateOnFatalError(logger, 'Uncaught Process Exception', error);
});

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { logger });
  const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS || 0);
  if (Number.isInteger(trustProxyHops) && trustProxyHops > 0) {
    app.getHttpAdapter().getInstance().set('trust proxy', trustProxyHops);
  }

  app.use((_request: any, response: any, next: () => void) => {
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('X-Frame-Options', 'DENY');
    response.setHeader('Referrer-Policy', 'no-referrer');
    response.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (_request.path?.startsWith('/api/')) {
      response.setHeader('Cache-Control', 'private, no-store');
    }
    next();
  });
  
  const prisma = app.get(PrismaService);
  
  let corsCache: { value: string; expires: number } | null = null;
  const getOrigins = async () => {
    if (corsCache && Date.now() < corsCache.expires) {
      return corsCache.value;
    }
    let configuredOrigins: string | undefined;
    try {
      const config = await prisma.systemConfiguration.findUnique({
        where: { key: 'cors_allowed_origins' }
      });
      configuredOrigins = config?.value || undefined;
    } catch (error: any) {
      // Keep the API reachable before the first database migration has created
      // system_configuration. The environment setting remains the fallback.
      if (error?.code !== 'P2021') throw error;
    }
    const value = configuredOrigins || process.env.CORS_ORIGIN || (process.env.NODE_ENV === 'production' ? '' : '*');
    corsCache = { value, expires: Date.now() + 60_000 };
    return value;
  };
  
  app.enableCors({
    credentials: true,
    origin: async (requestOrigin: string, callback: (err: Error | null, allow?: boolean) => void) => {
      try {
        const rawOrigins = await getOrigins();
        
        if (rawOrigins === '*' && process.env.NODE_ENV !== 'production') {
          return callback(null, true);
        }

        if (rawOrigins === '*') return callback(null, false);
        
        const allowedOrigins = rawOrigins.split(',').map((o) => o.trim());
        
        if (!requestOrigin || allowedOrigins.includes(requestOrigin)) {
          callback(null, true);
        } else {
          callback(new Error('Not allowed by CORS'), false);
        }
      } catch (err) {
        callback(null, false);
      }
    },
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    preflightContinue: false,
    optionsSuccessStatus: 204,
  });

  // Enable global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  // Enable global exception filter for unified error responses
  app.useGlobalFilters(new AllExceptionsFilter());

  // Setup Swagger / OpenAPI Documentation
  const swaggerConfig = new DocumentBuilder()
    .setTitle('JJ CMS API')
    .setDescription('Headless & Visual Content Management System Core REST & GraphQL APIs')
    .setVersion('1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        description: 'Enter your JWT access token',
        in: 'header',
      },
      'JWT-auth',
    )
    .addTag('auth', 'Authentication and password management')
    .addTag('health', 'System and database health checks')
    .addTag('content', 'Dynamic content records CRUD')
    .addTag('metadata', 'Schema builder and collections metadata')
    .addTag('users', 'User administration')
    .addTag('roles', 'Role-based access control')
    .addTag('uploads', 'Asset and media management')
    .build();

  if (process.env.NODE_ENV !== 'production') {
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document, {
      customSiteTitle: 'CMS API Documentation',
      swaggerOptions: { persistAuthorization: false, docExpansion: 'none', filter: true },
    });
  }

  const port = process.env.PORT || 4000;
  await app.listen(port);
  logger.log(`JJ CMS API is running on: http://localhost:${port}`);
  logger.log(`OpenAPI Swagger documentation available at: http://localhost:${port}/api/docs`);
}
void bootstrap().catch((error: unknown) => {
  terminateOnFatalError(logger, 'Failed to start API', error);
});
