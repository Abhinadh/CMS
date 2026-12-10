import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BaseService } from '../../shared/base.service';
import { PrismaService } from '../../shared/prisma.service';
import { User, Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { UserCacheService } from './services/user-cache.service';

@Injectable()
export class UsersService extends BaseService<any> {
  constructor(
    prisma: PrismaService,
    private readonly userCacheService: UserCacheService,
  ) {
    super(prisma, 'user');
  }

  private get userDelegate() {
    return this.modelDelegate as typeof this.prisma.user;
  }

  async findByEmail(email: string): Promise<User | null> {
    // Access database directly since email might be queried during login before JWT validation
    return this.prisma.user.findFirst({
      where: { email, deletedAt: null },
    });
  }

  override async findAll(params?: {
    skip?: number;
    take?: number;
    where?: unknown;
    orderBy?: unknown;
  }) {
    const { skip, take, where, orderBy } = params || {};
    const [items, total] = await Promise.all([
      this.userDelegate.findMany({
        skip,
        take,
        where: where as Prisma.UserWhereInput,
        orderBy: orderBy as Prisma.UserOrderByWithRelationInput,
        include: {
          userRoles: {
            include: {
              role: true,
            },
          },
        },
      }),
      this.userDelegate.count({ where: where as Prisma.UserWhereInput }),
    ]);

    const usersWithoutPassword = items.map((u) => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { passwordHash, ...rest } = u;
      return rest;
    });

    return {
      items: usersWithoutPassword,
      total,
    };
  }

  override async findOne(id: string) {
    const item = await this.userDelegate.findUnique({
      where: { id },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });
    if (!item) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash, ...rest } = item;
    return rest;
  }

  override async create(data: Record<string, unknown>, userId?: string) {
    const { password, roles, ...userData } = data;
    if (typeof userData.email === 'string') {
      const existingUser = await this.findByEmail(userData.email);
      if (existingUser) {
        throw new BadRequestException(`Email "${userData.email}" is already in use.`);
      }
    }
    let passwordHash = '';
    if (typeof password === 'string') {
      passwordHash = await bcrypt.hash(password, 10);
    }
    const user = (await super.create(
      {
        ...userData,
        passwordHash,
      },
      userId,
    )) as User;

    if (Array.isArray(roles) && roles.length > 0) {
      await this.syncRoles(user.id, roles as string[], userId);
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash: _, ...result } = user;
    return result;
  }

  override async update(
    id: string,
    data: Record<string, unknown>,
    expectedVersion: number,
    userId?: string,
  ) {
    const { password, roles, ...userData } = data;
    if (typeof userData.email === 'string') {
      const existingUser = await this.findByEmail(userData.email);
      if (existingUser && existingUser.id !== id) {
        throw new BadRequestException(`Email "${userData.email}" is already in use.`);
      }
    }
    const payload: Record<string, unknown> = { ...userData };

    if (
      typeof password === 'string' ||
      typeof userData.status === 'string' ||
      Array.isArray(roles)
    ) {
      payload.tokenVersion = { increment: 1 };
    }

    if (typeof password === 'string') {
      payload.passwordHash = await bcrypt.hash(password, 10);
    }

    const user = (await super.update(
      id,
      payload,
      expectedVersion,
      userId,
    )) as User;

    this.userCacheService.invalidate(id);

    if (Array.isArray(roles)) {
      await this.syncRoles(user.id, roles as string[], userId);
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash: _, ...result } = user;
    return result;
  }

  async syncRoles(targetUserId: string, roleIds: string[], userId?: string) {
    await this.findOne(targetUserId);
    const uniqueRoleIds = [...new Set(roleIds || [])].filter(Boolean);

    if (uniqueRoleIds.length > 0) {
      const existingRoles = await this.prisma.role.findMany({
        where: { id: { in: uniqueRoleIds }, deletedAt: null },
        select: { id: true },
      });
      const existingIds = new Set(existingRoles.map((role) => role.id));
      const missingIds = uniqueRoleIds.filter(
        (roleId) => !existingIds.has(roleId),
      );

      if (missingIds.length > 0) {
        throw new BadRequestException(
          `Invalid role IDs: ${missingIds.join(', ')}`,
        );
      }
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: targetUserId },
        data: { tokenVersion: { increment: 1 } },
      });
      await tx.userRole.deleteMany({
        where: { userId: targetUserId },
      });

      if (uniqueRoleIds.length > 0) {
        await tx.userRole.createMany({
          data: uniqueRoleIds.map((roleId) => ({
            userId: targetUserId,
            roleId,
            createdBy: userId,
            updatedBy: userId,
            version: 1,
          })),
          skipDuplicates: true,
        });
      }
    });

    this.userCacheService.invalidate(targetUserId);

    return this.findOne(targetUserId);
  }

  override async remove(id: string, userId?: string) {
    await this.prisma.user.update({ where: { id }, data: { tokenVersion: { increment: 1 } } });
    const user = (await super.remove(id, userId)) as User;
    
    this.userCacheService.invalidate(id);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash: _, ...result } = user;
    return result;
  }
}
