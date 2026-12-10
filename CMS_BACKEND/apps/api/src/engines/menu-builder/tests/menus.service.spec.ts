import { Test, TestingModule } from '@nestjs/testing';
import { MenusService } from '../services/menus.service';
import { PrismaService } from '../../../shared/prisma.service';
import { ConflictException } from '@nestjs/common';
import { MenuType, MenuStatus } from '@prisma/client';

const mockPrisma = {
  client: {
    cmsMenu: {
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      findUnique: jest.fn(),
    },
  },
};

describe('MenusService', () => {
  let service: MenusService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MenusService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<MenusService>(MenusService);
    jest.clearAllMocks();
  });

  describe('create()', () => {
    it('should throw ConflictException if slug already exists', async () => {
      mockPrisma.client.cmsMenu.findFirst.mockResolvedValue({ id: 'existing-id' });

      await expect(
        service.create({ name: 'CRM Sidebar', slug: 'crm_sidebar', menuType: MenuType.APPLICATION })
      ).rejects.toThrow(ConflictException);
    });

    it('should create menu if slug is unique', async () => {
      mockPrisma.client.cmsMenu.findFirst.mockResolvedValue(null);
      mockPrisma.client.cmsMenu.create.mockResolvedValue({
        id: 'new-id',
        name: 'CRM Sidebar',
        slug: 'crm_sidebar',
        menuType: MenuType.APPLICATION,
        status: MenuStatus.ACTIVE,
      });

      const res = await service.create({
        name: 'CRM Sidebar',
        slug: 'crm_sidebar',
        menuType: MenuType.APPLICATION,
      });

      expect(res).toBeDefined();
      expect(res.id).toBe('new-id');
    });
  });

  describe('update()', () => {
    it('should throw ConflictException if updated slug belongs to another menu', async () => {
      mockPrisma.client.cmsMenu.findUnique.mockResolvedValue({ id: 'menu-1', version: 1 });
      mockPrisma.client.cmsMenu.findFirst.mockResolvedValue({ id: 'menu-2' }); // Another menu shares this slug

      await expect(
        service.update('menu-1', { slug: 'new_slug' }, 1)
      ).rejects.toThrow(ConflictException);
    });

    it('should update menu successfully', async () => {
      mockPrisma.client.cmsMenu.findUnique.mockResolvedValue({ id: 'menu-1', version: 1 });
      mockPrisma.client.cmsMenu.findFirst.mockResolvedValue(null);
      mockPrisma.client.cmsMenu.update.mockResolvedValue({ id: 'menu-1', name: 'Updated Name', version: 2 });

      const res = await service.update('menu-1', { name: 'Updated Name', slug: 'new_slug' }, 1);
      expect(res).toBeDefined();
      expect(res.name).toBe('Updated Name');
    });
  });
});
