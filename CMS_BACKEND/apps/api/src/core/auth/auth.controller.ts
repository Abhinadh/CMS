import { Controller, Post, Get, Body, UseGuards, Res } from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { ResponseService } from '../../shared/response.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { CreatePasswordDto } from './dto/create-password.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { Throttle } from '@nestjs/throttler';

@Controller('api/auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly responseService: ResponseService,
  ) {}

  @Post('login')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async login(@Body() body: LoginDto, @Res({ passthrough: true }) response: Response) {
    const { email, password } = body;
    const result = await this.authService.login(email, password);
    response.cookie('cms_access', result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api',
      maxAge: 15 * 60 * 1000,
    });
    const { accessToken: _accessToken, ...safeResult } = result;
    return this.responseService.success(safeResult, 'Login successful');
  }

  @Post('forgot-password')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async forgotPassword(@Body() body: ForgotPasswordDto) {
    const result = await this.authService.forgotPassword(body.email);
    return this.responseService.success(
      result,
      'If an account exists with this email, password reset instructions have been sent.',
    );
  }

  @Post('create-password')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async createPassword(@Body() body: CreatePasswordDto) {
    const { email, password, token } = body;
    const result = await this.authService.createPassword(email, password, token);
    return this.responseService.success(
      result,
      'Password updated successfully',
    );
  }

  @Post('change-password')
  @UseGuards(JwtAuthGuard)
  async changePassword(
    @CurrentUser('id') userId: string,
    @Body() body: ChangePasswordDto,
  ) {
    const result = await this.authService.changePassword(
      userId,
      body.currentPassword,
      body.newPassword,
    );
    return this.responseService.success(
      result,
      'Password changed successfully',
    );
  }

  @Post('register')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async register(@Body() body: RegisterDto, @Res({ passthrough: true }) response: Response) {
    const result = await this.authService.register(body);
    response.cookie('cms_access', result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api',
      maxAge: 15 * 60 * 1000,
    });
    const { accessToken: _accessToken, ...safeResult } = result;
    return this.responseService.success(safeResult, 'Registration successful');
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  getProfile(@CurrentUser() user: any) {
    const { id, email, firstName, lastName, roles, permissions } = user;
    return this.responseService.success(
      { id, email, firstName, lastName, roles, permissions },
      'Profile retrieved successfully',
    );
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout(@CurrentUser('id') userId: string, @Res({ passthrough: true }) response: Response) {
    await this.authService.revokeSessions(userId);
    response.clearCookie('cms_access', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api',
    });
    return this.responseService.success({ success: true }, 'Logged out');
  }
}
