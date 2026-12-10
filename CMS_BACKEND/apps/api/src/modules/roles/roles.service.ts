import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { BaseService } from '../../shared/base.service';
import { PrismaService } from '../../shared/prisma.service';

@Injectable()
export class RolesService extends BaseService<any> {
  constructor(prisma: PrismaService) {
    super(prisma, 'role');
  }

  override async findAll(params?: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
  }) {
    const { skip, take, where, orderBy } = params || {};
    const [items, total] = await Promise.all([
      this.modelDelegate.findMany({
        skip,
        take,
        where,
        orderBy,
        include: {
          rolePermissions: {
            include: {
              permission: true,
            },
          },
        },
      }),
      this.modelDelegate.count({ where }),
    ]);

    return {
      items,
      total,
    };
  }

  override async findOne(id: string) {
    const item = await this.modelDelegate.findUnique({
      where: { id },
      include: {
        rolePermissions: {
          include: {
            permission: true,
          },
        },
      },
    });
    if (!item) {
      throw new NotFoundException(`Role with ID ${id} not found`);
    }
    return item;
  }

  async syncPermissions(roleId: string, permissionIds: string[], userId?: string) {
    await this.findOne(roleId);
    const uniquePermissionIds = [...new Set(permissionIds || [])].filter(Boolean);

    if (uniquePermissionIds.length > 0) {
      const existingPermissions = await this.prisma.client.permission.findMany({
        where: { id: { in: uniquePermissionIds } },
        select: { id: true },
      });
      const existingIds = new Set(existingPermissions.map((permission: any) => permission.id));
      const missingIds = uniquePermissionIds.filter((permissionId) => !existingIds.has(permissionId));

      if (missingIds.length > 0) {
        throw new BadRequestException(`Invalid permission IDs: ${missingIds.join(', ')}`);
      }
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.rolePermission.deleteMany({
        where: { roleId },
      });

      if (uniquePermissionIds.length > 0) {
        await tx.rolePermission.createMany({
          data: uniquePermissionIds.map((permissionId) => ({
            roleId,
            permissionId,
            createdBy: userId,
            updatedBy: userId,
            version: 1,
          })),
          skipDuplicates: true,
        });
      }
    });

    return this.findOne(roleId);
  }
}
