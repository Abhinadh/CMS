import { Injectable, Logger } from '@nestjs/common';
import { CacheService } from '../../../core/cache/cache.service';
import { UserRepository } from '../repositories/user.repository';
import { AuthenticatedUser } from '../../../core/auth/interfaces/authenticated-user.interface';

@Injectable()
export class UserCacheService {
  private readonly logger = new Logger(UserCacheService.name);

  constructor(
    private readonly cacheService: CacheService,
    private readonly userRepository: UserRepository,
  ) {}

  async getAuthenticatedUser(userId: string): Promise<AuthenticatedUser | null> {
    const cacheKey = `user:${userId}`;

    return this.cacheService.getOrSet(cacheKey, async () => {
      this.logger.debug(`Cache miss for user ${userId}. Fetching from DB.`);
      
      const user = await this.userRepository.findUserWithPermissions(userId);

      if (!user) {
        return null;
      }

      // Extract unique roles and permissions
      const roleSet = new Set<string>();
      const permissionSet = new Set<string>();

      user.userRoles.forEach((ur: any) => {
        if (ur.role) {
          roleSet.add(ur.role.name);
          ur.role.rolePermissions.forEach((rp: any) => {
            if (rp.permission) {
              permissionSet.add(rp.permission.name);
            }
          });
        }
      });

      return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        status: user.status,
        tokenVersion: user.tokenVersion,
        roles: Array.from(roleSet),
        permissions: Array.from(permissionSet),
      };
    }, 30000); // Cache for 30 seconds
  }

  invalidate(userId: string): void {
    const cacheKey = `user:${userId}`;
    this.cacheService.delete(cacheKey);
  }
}
