import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy';
import { UsersModule } from '../../modules/users/users.module';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: (() => {
        const secret = process.env.JWT_SECRET;
        if (!secret) {
          throw new Error('JWT_SECRET environment variable is not defined.');
        }
        if (process.env.NODE_ENV === 'production' && (Buffer.byteLength(secret) < 32 || /^(change|replace|your|vista_jwt_secret)/i.test(secret))) {
          throw new Error('Production JWT_SECRET must be a unique random secret of at least 32 bytes.');
        }
        return secret;
      })(),
      signOptions: {
        expiresIn: '15m',
      },
    }),
    UsersModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService, JwtStrategy, PassportModule],
})
export class AuthModule {}
