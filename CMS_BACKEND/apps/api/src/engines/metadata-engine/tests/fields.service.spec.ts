import { Test, TestingModule } from '@nestjs/testing';
import { FieldsService } from '../services/fields.service';
import { PrismaService } from '../../../shared/prisma.service';
import { CacheService } from '../../../core/cache/cache.service';
import { BadRequestException, ConflictException } from '@nestjs/common';

const mockPrisma = {
  client: {
    cmsCollection: {
      findFirst: jest.fn(),
    },
    cmsField: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  },
};

const mockCache = {
  deleteByPrefix: jest.fn(),
  get: jest.fn(),
  set: jest.fn(),
  delete: jest.fn(),
};

describe('FieldsService', () => {
  let service: FieldsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FieldsService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: CacheService, useValue: mockCache },
      ],
    }).compile();

    service = module.get<FieldsService>(FieldsService);
    jest.clearAllMocks();

    // Default: collection exists
    mockPrisma.client.cmsCollection.findFirst.mockResolvedValue({ id: 'col-1', tableName: 'posts' });
  });

  // ── Identifier validation ────────────────────────────────────────────────
  describe('createField() identifier validation', () => {
    it('should throw BadRequestException for invalid fieldName (camelCase)', async () => {
      await expect(
        service.createField('col-1', { fieldName: 'myField', displayName: 'My Field', fieldType: 'TEXT' })
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException for fieldName with spaces', async () => {
      await expect(
        service.createField('col-1', { fieldName: 'my field', displayName: 'My Field', fieldType: 'TEXT' })
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException for fieldName with hyphens', async () => {
      await expect(
        service.createField('col-1', { fieldName: 'my-field', displayName: 'My Field', fieldType: 'TEXT' })
      ).rejects.toThrow(BadRequestException);
    });

    it('should accept valid snake_case fieldName', async () => {
      mockPrisma.client.cmsField.findFirst.mockResolvedValue(null);
      mockPrisma.client.cmsField.create.mockResolvedValue({ id: 'f-1', fieldName: 'my_field' });
      await expect(
        service.createField('col-1', { fieldName: 'my_field', displayName: 'My Field', fieldType: 'TEXT' })
      ).resolves.toBeDefined();
    });
  });

  // ── Reserved name validation ─────────────────────────────────────────────
  describe('createField() reserved names', () => {
    const reservedNames = [
      'id', 'created_at', 'updated_at', 'deleted_at',
      'created_by', 'updated_by', 'status', 'version',
      'createdAt', 'updatedAt',
    ];

    reservedNames.forEach((name) => {
      it(`should throw BadRequestException for reserved name "${name}"`, async () => {
        await expect(
          service.createField('col-1', { fieldName: name, displayName: 'Test', fieldType: 'TEXT' })
        ).rejects.toThrow(BadRequestException);
      });
    });
  });

  // ── Duplicate field name ─────────────────────────────────────────────────
  describe('createField() duplicate check', () => {
    it('should throw ConflictException for duplicate fieldName', async () => {
      mockPrisma.client.cmsField.findFirst.mockResolvedValue({ id: 'existing', fieldName: 'title' });
      await expect(
        service.createField('col-1', { fieldName: 'title', displayName: 'Title', fieldType: 'TEXT' })
      ).rejects.toThrow(ConflictException);
    });
  });
});
