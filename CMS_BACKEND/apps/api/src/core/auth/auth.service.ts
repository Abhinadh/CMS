import {
  Injectable,
  UnauthorizedException,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../../modules/users/users.service';
import { UserCacheService } from '../../modules/users/services/user-cache.service';
import { AuthenticatedUser } from './interfaces/authenticated-user.interface';
import { RegisterDto } from './dto/register.dto';
import { PrismaService } from '../../shared/prisma.service';
import { User } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { createHmac } from 'crypto';
import { sendEmail } from '../../mailer';

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character];
  });

type PasswordTokenPayload = {
  sub?: string;
  email?: string;
  purpose?: string;
  tokenVersion?: number;
  passwordFingerprint?: string;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly userCacheService: UserCacheService,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async validateUser(userId: string, tokenVersion: number): Promise<AuthenticatedUser> {
    // Permission and account-status changes must take effect immediately across instances.
    this.userCacheService.invalidate(userId);
    const user = await this.userCacheService.getAuthenticatedUser(userId);
    if (!user || user.status !== 'ACTIVE' || user.tokenVersion !== tokenVersion) {
      throw new UnauthorizedException('Invalid or expired session');
    }
    return user;
  }

  async login(email: string, pass: string) {
    const user = await this.usersService.findByEmail(email);
    const dummyHash = '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';
    const isMatch = await bcrypt.compare(pass, user?.passwordHash || dummyHash);
    const locked = !!user?.lockedUntil && user.lockedUntil.getTime() > Date.now();
    if (!user || user.status !== 'ACTIVE' || locked || !isMatch) {
      if (user?.status === 'ACTIVE' && !locked) {
        const updated = await this.prisma.user.update({
          where: { id: user.id },
          data: { failedLoginAttempts: { increment: 1 } },
          select: { failedLoginAttempts: true },
        });
        if (updated.failedLoginAttempts >= 8) {
          await this.prisma.user.update({
            where: { id: user.id },
            data: { lockedUntil: new Date(Date.now() + 15 * 60 * 1000) },
          });
        }
      }
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.failedLoginAttempts || user.lockedUntil) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { failedLoginAttempts: 0, lockedUntil: null },
      });
    }

    const authUser = await this.userCacheService.getAuthenticatedUser(user.id);
    const roles = authUser?.roles || [];
    const permissions = authUser?.permissions || [];

    const payload = {
      tokenType: 'access',
      tokenVersion: user.tokenVersion,
      email: user.email,
      sub: user.id,
      roles,
      permissions,
      firstName: user.firstName,
      lastName: user.lastName,
    };

    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles,
        permissions,
      },
    };
  }

  async forgotPassword(email: string) {
    const user = await this.usersService.findByEmail(email);
    // Return early to prevent email enumeration if user not found or inactive
    if (!user || user.status !== 'ACTIVE') {
      return { sent: true };
    }

    const resetToken = this.jwtService.sign(
      {
        sub: user.id,
        email: user.email,
        purpose: 'password_reset',
        tokenVersion: user.tokenVersion,
        passwordFingerprint: this.passwordFingerprint(user.passwordHash),
      },
      { expiresIn: '15m', secret: this.passwordResetSecret() },
    );

    try {
      await sendEmail({
        to: user.email,
        subject: 'Reset your password - JJ CMS',
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
            <h2>Password Reset Request</h2>
            <p>Hello ${escapeHtml(user.firstName)},</p>
            <p>You requested to set/reset your password for JJ CMS. Use the verification token below to complete the process:</p>
            <div style="background: #f4f4f4; padding: 12px; border-radius: 6px; word-break: break-all; font-family: monospace;">
              ${resetToken}
            </div>
            <p style="margin-top: 16px; font-size: 13px; color: #777;">This token can be used once and will expire in 15 minutes. If you did not make this request, please disregard this email.</p>
          </div>
        `,
      });
    } catch (err: unknown) {
      console.warn('Failed to deliver password reset email:', err instanceof Error ? err.message : err);
    }

    return { sent: true };
  }

  async createPassword(email: string, pass: string, token: string) {
    if (!token) {
      throw new BadRequestException('A valid verification token is required to set a password');
    }

    let payload: PasswordTokenPayload;
    try {
      payload = this.jwtService.verify<PasswordTokenPayload>(token, {
        secret: this.passwordResetSecret(),
      });
    } catch {
      throw new UnauthorizedException('Verification token is invalid or expired');
    }

    if (
      !payload ||
      (payload.purpose !== 'password_reset' && payload.purpose !== 'invite') ||
      typeof payload.email !== 'string' ||
      payload.email.toLowerCase() !== email.toLowerCase()
    ) {
      throw new UnauthorizedException('Token is invalid or does not match the provided email address');
    }

    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('User not found. Please contact administrator.');
    }

    if (
      user.status !== 'ACTIVE' ||
      payload.sub !== user.id ||
      payload.tokenVersion !== user.tokenVersion ||
      payload.passwordFingerprint !== this.passwordFingerprint(user.passwordHash)
    ) {
      throw new UnauthorizedException('Verification token is no longer valid');
    }

    // Update password in db using standard usersService.update
    await this.usersService.update(user.id, { password: pass }, user.version);

    return { email: user.email };
  }

  async changePassword(userId: string, currentPass: string, newPass: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId, deletedAt: null },
    });
    if (!user || user.status !== 'ACTIVE') {
      throw new UnauthorizedException('User not found or inactive');
    }

    const isMatch = await bcrypt.compare(currentPass, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Current password does not match');
    }

    await this.usersService.update(user.id, { password: newPass }, user.version, userId);
    return { success: true };
  }

  async register(dto: RegisterDto) {
    const regConfig = await this.prisma.systemConfiguration.findUnique({
      where: { key: 'allow_user_registration' },
    });
    if (regConfig && regConfig.value === 'false') {
      throw new BadRequestException('User registration is currently disabled by administrator');
    }

    const existingUser = await this.usersService.findByEmail(dto.email);
    if (existingUser) {
      throw new ConflictException('Email is already registered');
    }

    // 1. Find or create the USER role
    let role = await this.prisma.role.findFirst({
      where: { name: 'USER', deletedAt: null },
    });

    if (!role) {
      role = await this.prisma.role.create({
        data: {
          name: 'USER',
          description: 'Default role for registered users',
          version: 1,
        },
      });

      // 2. Set up default permissions for USER role (e.g. read:forms, read:content)
      const defaultPerms = [
        {
          name: 'read:forms',
          description: 'Can fetch form layout schemas',
          resource: 'forms',
          action: 'read',
        },
        {
          name: 'read:content',
          description: 'Can fetch dynamic content',
          resource: 'content',
          action: 'read',
        },
        {
          name: 'create:content',
          description: 'Can create dynamic content',
          resource: 'content',
          action: 'create',
        },
      ];

      for (const p of defaultPerms) {
        let perm = await this.prisma.permission.findUnique({
          where: { name: p.name },
        });
        if (perm && perm.deletedAt !== null) {
          perm = null;
        }

        if (!perm) {
          perm = await this.prisma.permission.create({
            data: { ...p, version: 1 },
          });
        }

        // Link permission to role
        await this.prisma.rolePermission.create({
          data: {
            roleId: role.id,
            permissionId: perm.id,
            version: 1,
          },
        });
      }
    }

    // 3. Create the user with usersService
    const user = (await this.usersService.create({
      email: dto.email,
      password: dto.password,
      firstName: dto.firstName,
      lastName: dto.lastName,
      roles: [role.id],
    })) as User;

    // 4. Sign the token and return profile
    const authUser = await this.userCacheService.getAuthenticatedUser(user.id);
    const roles = authUser?.roles || ['USER'];
    const permissions = authUser?.permissions || [];

    const payload = {
      tokenType: 'access',
      tokenVersion: user.tokenVersion,
      email: user.email,
      sub: user.id,
      roles,
      permissions,
      firstName: user.firstName,
      lastName: user.lastName,
    };

    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles,
        permissions,
      },
    };
  }

  private passwordResetSecret(): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET environment variable is not defined.');
    return createHmac('sha256', secret).update('cms-password-reset-token-v1').digest('hex');
  }

  private passwordFingerprint(passwordHash: string): string {
    return createHmac('sha256', this.passwordResetSecret())
      .update(passwordHash)
      .digest('hex');
  }

  async revokeSessions(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { tokenVersion: { increment: 1 } },
    });
    this.userCacheService.invalidate(userId);
  }
}
