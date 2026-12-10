import { Test, TestingModule } from '@nestjs/testing';
import { MenuItemsService } from '../services/menu-items.service';
import { PrismaService } from '../../../shared/prisma.service';
import { ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';

const mockPrisma = {
  client: {
    cmsMenu: {
      findFirst: jest.fn(),
    },
    cmsMenuItem: {
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
  },
};

describe('MenuItemsService', () => {
  let service: MenuItemsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MenuItemsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<MenuItemsService>(MenuItemsService);
    jest.clearAllMocks();
  });

  describe('createMenuItem()', () => {
    it('should throw NotFoundException if menu does not exist', async () => {
      mockPrisma.client.cmsMenu.findFirst.mockResolvedValue(null);

      await expect(
        service.createMenuItem('menu-1', { title: 'Home', route: '/home' })
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if parent menu item belongs to another menu', async () => {
      mockPrisma.client.cmsMenu.findFirst.mockResolvedValue({ id: 'menu-1' });
      // Parent is in menu-2
      mockPrisma.client.cmsMenuItem.findFirst.mockResolvedValueOnce({ id: 'parent-1', menuId: 'menu-2' });

      await expect(
        service.createMenuItem('menu-1', { title: 'Sub', route: '/sub', parentId: 'parent-1' })
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw ConflictException if route already exists in this menu', async () => {
      mockPrisma.client.cmsMenu.findFirst.mockResolvedValue({ id: 'menu-1' });
      // Route query returns duplicate
      mockPrisma.client.cmsMenuItem.findFirst.mockResolvedValueOnce({ id: 'existing-item', route: '/home' });

      await expect(
        service.createMenuItem('menu-1', { title: 'Home V2', route: '/home' })
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('update()', () => {
    it('should throw ConflictException if circular parent-child dependency is detected', async () => {
      mockPrisma.client.cmsMenuItem.findUnique.mockResolvedValue({ id: 'item-1', menuId: 'menu-1', version: 1 });
      
      // Tracer queries for checking circular relation:
      // First trace returns parent whose parent is 'item-1' (circular!)
      mockPrisma.client.cmsMenuItem.findFirst
        .mockResolvedValueOnce({ id: 'parent-1', menuId: 'menu-1', parentId: 'item-1' }) // parentScope check passes
        .mockResolvedValueOnce({ id: 'parent-1', menuId: 'menu-1', parentId: 'item-1' }) // trace 1: parent's parentId is item-1
        .mockResolvedValueOnce({ id: 'item-1', menuId: 'menu-1', parentId: null });      // trace 2: item-1's parentId is null (ends trace)

      await expect(
        service.update('item-1', { parentId: 'parent-1' }, 1)
      ).rejects.toThrow(ConflictException);
    });

    it('should throw ConflictException if updated route matches another item in same menu', async () => {
      mockPrisma.client.cmsMenuItem.findUnique.mockResolvedValue({ id: 'item-1', menuId: 'menu-1', version: 1 });
      
      // Route uniqueness check finds duplicate
      mockPrisma.client.cmsMenuItem.findFirst.mockResolvedValueOnce({ id: 'item-2', menuId: 'menu-1', route: '/dup' });

      await expect(
        service.update('item-1', { route: '/dup' }, 1)
      ).rejects.toThrow(ConflictException);
    });
  });
});
