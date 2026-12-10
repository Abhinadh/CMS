import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../../modules/users/users.service';
import { UserCacheService } from '../../modules/users/services/user-cache.service';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../shared/prisma.service';
import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { createHmac } from 'crypto';

describe('AuthService Password Reset Security', () => {
  const testSecret = 'test-secret-for-password-reset-security';
  const previousSecret = process.env.JWT_SECRET;

  beforeAll(() => {
    process.env.JWT_SECRET = testSecret;
  });

  afterAll(() => {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  });

  let service: AuthService;
  let jwtService: JwtService;

  const mockUsersService = {
    findByEmail: jest.fn(),
    update: jest.fn(),
  };

  const mockUserCacheService = {
    getAuthenticatedUser: jest.fn(),
  };

  const mockPrisma = {
    user: {
      findUnique: jest.fn(),
    },
    systemConfiguration: {
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: UserCacheService, useValue: mockUserCacheService },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn().mockReturnValue('mock-jwt-token'),
            verify: jest.fn(),
          },
        },
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jwtService = module.get<JwtService>(JwtService);
  });

  it('should reject createPassword if token is missing', async () => {
    await expect(service.createPassword('admin@vista.com', 'newPassword123', '')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('should reject createPassword if token verification fails', async () => {
    jest.spyOn(jwtService, 'verify').mockImplementation(() => {
      throw new Error('jwt expired');
    });

    await expect(
      service.createPassword('admin@vista.com', 'newPassword123', 'expired-token'),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('should reject createPassword if token purpose is not password_reset or invite', async () => {
    jest.spyOn(jwtService, 'verify').mockReturnValue({
      email: 'admin@vista.com',
      purpose: 'something_else',
    });

    await expect(
      service.createPassword('admin@vista.com', 'newPassword123', 'invalid-purpose-token'),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('should reject createPassword if token email does not match the target email', async () => {
    jest.spyOn(jwtService, 'verify').mockReturnValue({
      email: 'other@vista.com',
      purpose: 'password_reset',
    });

    await expect(
      service.createPassword('admin@vista.com', 'newPassword123', 'mismatched-email-token'),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('should allow createPassword when valid token matches email and user exists', async () => {
    const passwordHash = 'stored-password-hash';
    const resetSecret = createHmac('sha256', testSecret)
      .update('cms-password-reset-token-v1')
      .digest('hex');
    jest.spyOn(jwtService, 'verify').mockReturnValue({
      sub: 'user-123',
      email: 'admin@vista.com',
      purpose: 'password_reset',
      tokenVersion: 0,
      passwordFingerprint: createHmac('sha256', resetSecret)
        .update(passwordHash)
        .digest('hex'),
    });

    mockUsersService.findByEmail.mockResolvedValue({
      id: 'user-123',
      email: 'admin@vista.com',
      version: 1,
      status: 'ACTIVE',
      tokenVersion: 0,
      passwordHash,
    });
    mockUsersService.update.mockResolvedValue({
      id: 'user-123',
      email: 'admin@vista.com',
    });

    const result = await service.createPassword('admin@vista.com', 'newPassword123', 'valid-token');
    expect(result).toEqual({ email: 'admin@vista.com' });
    expect(mockUsersService.update).toHaveBeenCalledWith('user-123', { password: 'newPassword123' }, 1);
  });
});
