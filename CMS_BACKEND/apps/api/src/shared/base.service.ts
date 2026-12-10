import { ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from './prisma.service';

export abstract class BaseService<TModel> {
  constructor(
    protected readonly prisma: PrismaService,
    protected readonly modelName: string,
  ) {}

  protected get modelDelegate() {
    return (this.prisma.client as any)[this.modelName];
  }

  protected get rawModelDelegate() {
    return (this.prisma as any)[this.modelName];
  }

  async findAll(params?: {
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
      }),
      this.modelDelegate.count({ where }),
    ]);

    return {
      items,
      total,
    };
  }

  async findOne(id: string): Promise<TModel> {
    const item = await this.modelDelegate.findUnique({
      where: { id },
    });
    if (!item) {
      throw new NotFoundException(`${this.modelName} with ID ${id} not found`);
    }
    return item;
  }

  async create(data: any, userId?: string): Promise<TModel> {
    const payload = {
      ...data,
      createdBy: userId,
      updatedBy: userId,
      version: 1,
    };
    return this.modelDelegate.create({
      data: payload,
    });
  }

  async update(id: string, data: any, expectedVersion: number, userId?: string): Promise<TModel> {
    const current = await this.findOne(id);
    
    if ((current as any).version !== expectedVersion) {
      throw new ConflictException(
        `Optimistic lock failed. Record version is ${(current as any).version}, but expected ${expectedVersion}.`,
      );
    }

    const payload = {
      ...data,
      updatedBy: userId,
      version: expectedVersion + 1,
    };

    try {
      return await this.modelDelegate.update({
        where: { id, version: expectedVersion },
        data: payload,
      });
    } catch (error: any) {
      if (error.code === 'P2025') {
        throw new ConflictException('The record was modified or deleted by another process.');
      }
      throw error;
    }
  }

  async remove(id: string, userId?: string): Promise<TModel> {
    await this.findOne(id);
    
    return this.modelDelegate.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: 'INACTIVE',
        updatedBy: userId,
      },
    });
  }
}
