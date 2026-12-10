import { Test, TestingModule } from '@nestjs/testing';
import { RelationshipsService } from '../services/relationships.service';
import { PrismaService } from '../../../shared/prisma.service';
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { CacheService } from '../../../core/cache/cache.service';

const mockCacheService = {
  deleteByPrefix: jest.fn(),
};

const mockPrisma = {
  client: {
    cmsCollection: {
      findFirst: jest.fn(),
    },
    cmsRelationship: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  },
};

describe('RelationshipsService', () => {
  let service: RelationshipsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RelationshipsService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: CacheService, useValue: mockCacheService },
      ],
    }).compile();

    service = module.get<RelationshipsService>(RelationshipsService);
    jest.clearAllMocks();

    // Default: both collections exist
    mockPrisma.client.cmsCollection.findFirst
      .mockResolvedValueOnce({ id: 'source-col', name: 'Posts', tableName: 'posts' })
      .mockResolvedValueOnce({ id: 'target-col', name: 'Authors', tableName: 'authors' });
  });

  // ── relationName identifier validation ───────────────────────────────────
  describe('create() identifier validation', () => {
    it('should throw BadRequestException for invalid relationName (camelCase)', async () => {
      await expect(
        service.create({
          sourceCollectionId: 'source-col',
          targetCollectionId: 'target-col',
          relationType: 'MANY_TO_ONE',
          relationName: 'myRelation',
        })
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException for relationName with hyphens', async () => {
      await expect(
        service.create({
          sourceCollectionId: 'source-col',
          targetCollectionId: 'target-col',
          relationType: 'MANY_TO_ONE',
          relationName: 'my-relation',
        })
      ).rejects.toThrow(BadRequestException);
    });
  });

  // ── Duplicate relationName ───────────────────────────────────────────────
  describe('create() duplicate relationName', () => {
    it('should throw ConflictException for duplicate relationName within same source collection', async () => {
      mockPrisma.client.cmsRelationship.findFirst
        .mockResolvedValueOnce({ id: 'existing-rel', relationName: 'author' }); // duplicate name
      await expect(
        service.create({
          sourceCollectionId: 'source-col',
          targetCollectionId: 'target-col',
          relationType: 'MANY_TO_ONE',
          relationName: 'author',
        })
      ).rejects.toThrow(ConflictException);
    });
  });

  // ── Duplicate FK constraint ──────────────────────────────────────────────
  describe('create() duplicate FK constraint', () => {
    it('should throw ConflictException for same source+target+type combo', async () => {
      mockPrisma.client.cmsRelationship.findFirst
        .mockResolvedValueOnce(null)           // relation name check passes
        .mockResolvedValueOnce({ id: 'dup' }); // duplicate FK combo check
      await expect(
        service.create({
          sourceCollectionId: 'source-col',
          targetCollectionId: 'target-col',
          relationType: 'MANY_TO_ONE',
          relationName: 'author_v2',
        })
      ).rejects.toThrow(ConflictException);
    });
  });

  // ── Missing target collection ────────────────────────────────────────────
  describe('create() target collection validation', () => {
    it('should throw NotFoundException when target collection does not exist', async () => {
      // Re-mock: source exists, target does not
      mockPrisma.client.cmsCollection.findFirst
        .mockReset()
        .mockResolvedValueOnce({ id: 'source-col', tableName: 'posts' }) // source found
        .mockResolvedValueOnce(null);                // target NOT found
      mockPrisma.client.cmsRelationship.findFirst.mockResolvedValue(null);

      await expect(
        service.create({
          sourceCollectionId: 'source-col',
          targetCollectionId: 'nonexistent',
          relationType: 'MANY_TO_ONE',
          relationName: 'author',
        })
      ).rejects.toThrow(NotFoundException);
    });
  });
});
