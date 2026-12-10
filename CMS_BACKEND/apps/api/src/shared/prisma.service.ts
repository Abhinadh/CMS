import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private _extendedClient: any;

  constructor() {
    super({
      log: ['info', 'warn', 'error'],
    });

    const self = this;
    const BYPASS_MODELS = ['CmsSchemaMigration', 'UserRole', 'RolePermission', 'AuditLog', 'ActivityLog', 'CmsCollection', 'CmsField'];
    const toDelegateName = (model: string) => model.charAt(0).toLowerCase() + model.slice(1);
    const BYPASS_MODEL_NAMES = new Set([
      ...BYPASS_MODELS,
      ...BYPASS_MODELS.map(toDelegateName),
    ]);
    const getDelegate = (model: string) => (self as any)[toDelegateName(model)] || (self as any)[model];

    // Extended client for soft-deletion filtering
    this._extendedClient = this.$extends({
      query: {
        $allModels: {
          async delete({ model, args }) {
            const delegate = getDelegate(model);
            if (BYPASS_MODEL_NAMES.has(model)) {
              return delegate.delete(args);
            }
            return delegate.update({
              where: args.where,
              data: {
                deletedAt: new Date(),
                status: 'INACTIVE',
              },
            });
          },
          async deleteMany({ model, args }) {
            const delegate = getDelegate(model);
            if (BYPASS_MODEL_NAMES.has(model)) {
              return delegate.deleteMany(args);
            }
            return delegate.updateMany({
              where: args.where,
              data: {
                deletedAt: new Date(),
                status: 'INACTIVE',
              },
            });
          },
          async findUnique({ model, args, query }) {
            const result = await query(args);
            if (!BYPASS_MODEL_NAMES.has(model) && result && (result as any).deletedAt !== null) {
              return null;
            }
            return result;
          },
          async findFirst({ model, args, query }) {
            if (!BYPASS_MODEL_NAMES.has(model)) {
              args.where = { ...args.where, deletedAt: null };
            }
            return query(args);
          },
          async findMany({ model, args, query }) {
            if (!BYPASS_MODEL_NAMES.has(model)) {
              if (args.where) {
                // Ensure we exclude items where deletedAt is set
                if ((args.where as any).AND) {
                  const andList = Array.isArray((args.where as any).AND)
                    ? (args.where as any).AND
                    : [(args.where as any).AND];
                  (args.where as any).AND = [...andList, { deletedAt: null }];
                } else {
                  args.where = { ...args.where, deletedAt: null };
                }
              } else {
                args.where = { deletedAt: null };
              }
            }
            return query(args);
          },
          async count({ model, args, query }) {
            if (!BYPASS_MODEL_NAMES.has(model)) {
              if (args.where) {
                args.where = { ...args.where, deletedAt: null };
              } else {
                args.where = { deletedAt: null };
              }
            }
            return query(args);
          },
        },
      },
    });
  }

  get client() {
    return this._extendedClient;
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
