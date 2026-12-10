import { LoggerService } from '@nestjs/common';

export function terminateOnFatalError(
  logger: Pick<LoggerService, 'error'>,
  message: string,
  error: unknown,
): never {
  try {
    const details =
      error instanceof Error ? error.stack || error.message : String(error);
    logger.error(`${message}: ${details}`);
  } finally {
    process.exit(1);
  }
}
