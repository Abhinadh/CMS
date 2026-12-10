import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Reflector } from '@nestjs/core';
import { AUDIT_ACTION_KEY } from '../decorators/audit-action.decorator';
import { PrismaService } from '../../shared/prisma.service';

const redactSensitive = (value: any): any => {
  if (Array.isArray(value)) return value.map(redactSensitive);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).map(([key, child]) =>
    /password|token|secret|authorization|api[-_]?key/i.test(key)
      ? [key, '[REDACTED]']
      : [key, redactSensitive(child)],
  ));
};

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url, body, user, ip, headers } = request;
    const userAgent = headers['user-agent'];

    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      const action =
        this.reflector.get<string>(AUDIT_ACTION_KEY, context.getHandler()) ||
        `${method} ${url}`;

      const entityId = request.params?.id || null;
      const pathParts = url.split('?')[0].split('/');
      const entityName = pathParts[2] || pathParts[1] || 'system';

      return next.handle().pipe(
        tap(async (response) => {
          try {
            const userId = user?.id || null;
            
            // Format and truncate JSON values if they are too large
            const newValues = response?.data ? JSON.stringify(redactSensitive(response.data)) : (response ? JSON.stringify(redactSensitive(response)) : null);
            const oldValues = ['PUT', 'PATCH', 'DELETE'].includes(method)
              ? JSON.stringify(redactSensitive(body))
              : null;

            await this.prisma.client.auditLog.create({
              data: {
                userId,
                action,
                entityName,
                entityId,
                oldValues: oldValues && oldValues.length < 2000 ? oldValues : null,
                newValues: newValues && newValues.length < 2000 ? newValues : null,
                ipAddress: ip,
                userAgent,
                createdBy: userId,
                updatedBy: userId,
              },
            });
          } catch (err) {
            console.error('Failed to write audit log:', err);
          }
        }),
      );
    }

    return next.handle();
  }
}
