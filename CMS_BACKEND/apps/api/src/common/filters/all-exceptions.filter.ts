import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // Skip handling if this is not an HTTP request (e.g. GraphQL or WebSocket)
    if (!response || typeof response.status !== 'function') {
      return;
    }

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errorName = 'Internal Server Error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();

      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        const body = res as Record<string, any>;
        if (Array.isArray(body.message)) {
          message = body.message.join('; ');
        } else if (body.message) {
          message = String(body.message);
        }
        if (body.error) {
          errorName = String(body.error);
        }
      }
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      // Prisma known request errors
      switch (exception.code) {
        case 'P2002': {
          // Unique constraint failed
          const target = (exception.meta?.target as string[])?.join(', ') || 'field';
          status = HttpStatus.CONFLICT;
          message = `Unique constraint failed on ${target}. The value already exists.`;
          errorName = 'Conflict';
          break;
        }
        case 'P2025': {
          // Record not found
          status = HttpStatus.NOT_FOUND;
          message = (exception.meta?.cause as string) || 'Record not found.';
          errorName = 'Not Found';
          break;
        }
        case 'P2003': {
          // Foreign key constraint failed
          const field = (exception.meta?.field_name as string) || 'relation';
          status = HttpStatus.BAD_REQUEST;
          message = `Foreign key constraint failed on ${field}. Referenced record does not exist.`;
          errorName = 'Bad Request';
          break;
        }
        default: {
          status = HttpStatus.BAD_REQUEST;
          message = `Database query error: ${exception.message.split('\n').pop() || 'Unknown database error'}`;
          errorName = 'Database Error';
          break;
        }
      }
    } else if (exception instanceof Prisma.PrismaClientValidationError) {
      status = HttpStatus.BAD_REQUEST;
      message = 'Database validation failed for input parameters.';
      errorName = 'Bad Request';
    } else if (exception instanceof Error) {
      // Uncaught system error
      this.logger.error(
        `Unhandled exception at ${request.method} ${request.url}: ${exception.message}`,
        exception.stack,
      );
      // In production, avoid leaking raw internal system stack/messages
      if (process.env.NODE_ENV === 'production') {
        message = 'An unexpected internal error occurred.';
      } else {
        message = exception.message;
      }
    }

    const errorResponse = {
      success: false,
      statusCode: status,
      message,
      error: errorName,
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    response.status(status).json(errorResponse);
  }
}
