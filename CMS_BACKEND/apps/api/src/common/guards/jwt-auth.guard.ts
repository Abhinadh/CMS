import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  getRequest(context: ExecutionContext) {
    const type = context.getType();
    if (type === 'ws') {
      return context.switchToWs().getClient().handshake;
    }
    if ((type as string) === 'graphql') {
      const { GqlExecutionContext } = require('@nestjs/graphql');
      const ctx = GqlExecutionContext.create(context);
      return ctx.getContext().req;
    }
    return context.switchToHttp().getRequest();
  }
}
