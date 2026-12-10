import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { FormsRepository } from '../repositories/forms.repository';
import { FormSchemaService } from './form-schema.service';
import { CreateFormDto } from '../dto/create-form.dto';
import { UpdateFormDto } from '../dto/update-form.dto';

@Injectable()
export class FormsService {
  constructor(
    private readonly formRepository: FormsRepository,
    private readonly schemaService: FormSchemaService,
  ) {}

  async create(dto: CreateFormDto, userId?: string) {
    // Validate schema
    this.schemaService.validateSchema(dto.schema);

    // Check slug uniqueness
    const existing = await this.formRepository.findBySlug(dto.slug);
    if (existing) {
      throw new ConflictException(`Form with slug "${dto.slug}" already exists.`);
    }

    const payload = {
      ...dto,
      createdBy: userId,
      updatedBy: userId,
      version: 1,
    };
    return this.formRepository.create(payload);
  }

  async findAll(params?: { skip?: number; take?: number; where?: any; orderBy?: any }) {
    return this.formRepository.findMany(params);
  }

  async findOne(id: string) {
    const form = await this.formRepository.findById(id);
    if (!form) {
      throw new NotFoundException(`Form with ID ${id} not found`);
    }
    return form;
  }

  async findBySlug(slug: string) {
    const form = await this.formRepository.findBySlug(slug);
    if (!form) {
      throw new NotFoundException(`Form with slug "${slug}" not found`);
    }
    return form;
  }

  async update(id: string, dto: Omit<UpdateFormDto, 'version'>, expectedVersion: number, userId?: string) {
    const current = await this.findOne(id);
    if (current.version !== expectedVersion) {
      throw new ConflictException(
        `Optimistic lock failed. Record version is ${current.version}, but expected ${expectedVersion}.`,
      );
    }

    if (dto.schema) {
      this.schemaService.validateSchema(dto.schema);
    }

    if (dto.slug) {
      const existing = await this.formRepository.findBySlug(dto.slug);
      if (existing && existing.id !== id) {
        throw new ConflictException(`Form with slug "${dto.slug}" already exists.`);
      }
    }

    const payload = {
      ...dto,
      updatedBy: userId,
      version: expectedVersion + 1,
    };

    try {
      return await this.formRepository.update(id, expectedVersion, payload);
    } catch (error: any) {
      if (error.code === 'P2025') {
        throw new ConflictException('The record was modified or deleted by another process.');
      }
      throw error;
    }
  }

  async remove(id: string, userId?: string) {
    const current = await this.findOne(id);
    const payload = {
      deletedAt: new Date(),
      status: 'INACTIVE',
      updatedBy: userId,
    };
    return this.formRepository.update(id, current.version, payload);
  }
}
