import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { REQUIRE_PERMISSIONS_KEY } from '../decorators/require-permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      REQUIRE_PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }
    let request = context.switchToHttp().getRequest();
    if (!request || Object.keys(request).length === 0) {
      const type = context.getType();
      if ((type as string) === 'graphql') {
        const { GqlExecutionContext } = require('@nestjs/graphql');
        const ctx = GqlExecutionContext.create(context);
        request = ctx.getContext().req;
      }
    }
    const user = request?.user;
    if (!user || !user.permissions) {
      return false;
    }
    // Grant access if the user has ALL of the required permissions for the endpoint
    return requiredPermissions.every((permission) =>
      user.permissions.includes(permission),
    );
  }
}
