import { Injectable, LoggerService } from '@nestjs/common';

@Injectable()
export class StructuredLoggerService implements LoggerService {
  private readonly isProduction =
    process.env.NODE_ENV === 'production' || process.env.LOG_FORMAT === 'json';

  log(message: any, ...optionalParams: any[]) {
    this.print('info', message, optionalParams);
  }

  error(message: any, ...optionalParams: any[]) {
    this.print('error', message, optionalParams);
  }

  warn(message: any, ...optionalParams: any[]) {
    this.print('warn', message, optionalParams);
  }

  debug(message: any, ...optionalParams: any[]) {
    this.print('debug', message, optionalParams);
  }

  verbose(message: any, ...optionalParams: any[]) {
    this.print('verbose', message, optionalParams);
  }

  private print(level: string, message: any, optionalParams: any[]) {
    const context =
      optionalParams.length > 0 && typeof optionalParams[optionalParams.length - 1] === 'string'
        ? optionalParams[optionalParams.length - 1]
        : 'Application';

    if (this.isProduction) {
      const payload: Record<string, unknown> = {
        level,
        timestamp: new Date().toISOString(),
        context,
        message: typeof message === 'object' ? message : String(message),
      };

      if (optionalParams.length > 1) {
        payload.meta = optionalParams.slice(0, -1);
      }

      process.stdout.write(JSON.stringify(payload) + '\n');
    } else {
      const timestamp = new Date().toLocaleTimeString();
      const prefix = `[JJ CMS] ${process.pid} - ${timestamp}  ${level.toUpperCase()} [${context}]`;
      if (level === 'error') {
        console.error(`${prefix} ${message}`, ...optionalParams);
      } else if (level === 'warn') {
        console.warn(`${prefix} ${message}`, ...optionalParams);
      } else {
        console.log(`${prefix} ${message}`, ...optionalParams);
      }
    }
  }
}
