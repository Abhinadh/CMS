import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma.service';

@Injectable()
export class FormsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(params?: {
    skip?: number;
    take?: number;
    where?: any;
    orderBy?: any;
  }) {
    const { skip, take, where, orderBy } = params || {};
    const [items, total] = await Promise.all([
      this.prisma.client.cmsForm.findMany({
        skip,
        take,
        where,
        orderBy,
      }),
      this.prisma.client.cmsForm.count({ where }),
    ]);

    return { items, total };
  }

  async findById(id: string) {
    return this.prisma.client.cmsForm.findUnique({
      where: { id },
    });
  }

  async findBySlug(slug: string) {
    return this.prisma.client.cmsForm.findFirst({
      where: { slug },
    });
  }

  async create(data: any) {
    return this.prisma.client.cmsForm.create({
      data,
    });
  }

  async update(id: string, version: number, data: any) {
    return this.prisma.client.cmsForm.update({
      where: { id, version },
      data,
    });
  }
}
