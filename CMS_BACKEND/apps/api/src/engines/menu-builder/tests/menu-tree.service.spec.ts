import { Test, TestingModule } from '@nestjs/testing';
import { MenuTreeService } from '../services/menu-tree.service';
import { MenuItemsService } from '../services/menu-items.service';
import { MenuPermissionFilterService } from '../services/menu-permission-filter.service';
import { PrismaService } from '../../../shared/prisma.service';
import { MenuStatus } from '@prisma/client';

const mockPrisma = {
  client: {
    cmsMenu: {
      findFirst: jest.fn().mockResolvedValue({ id: 'menu-1' }),
    },
  },
};

const mockMenuItemsService = {
  findByMenuId: jest.fn(),
};

describe('MenuTreeService', () => {
  let service: MenuTreeService;

  const mockItems = [
    {
      id: 'root-1',
      menuId: 'menu-1',
      parentId: null,
      title: 'Administration',
      route: '/admin',
      sortOrder: 1,
      status: MenuStatus.ACTIVE,
      version: 1,
      permissionCode: null,
    },
    {
      id: 'child-1',
      menuId: 'menu-1',
      parentId: 'root-1',
      title: 'Users',
      route: '/admin/users',
      sortOrder: 1,
      status: MenuStatus.ACTIVE,
      version: 1,
      permissionCode: 'users.view',
    },
    {
      id: 'child-2',
      menuId: 'menu-1',
      parentId: 'root-1',
      title: 'Roles',
      route: '/admin/roles',
      sortOrder: 2,
      status: MenuStatus.ACTIVE,
      version: 1,
      permissionCode: 'roles.view',
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MenuTreeService,
        MenuPermissionFilterService,
        { provide: MenuItemsService, useValue: mockMenuItemsService },
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<MenuTreeService>(MenuTreeService);
    jest.clearAllMocks();
  });

  it('should compile recursive tree and exclude items when permissions are missing', async () => {
    mockMenuItemsService.findByMenuId.mockResolvedValue(mockItems);

    // User only has 'users.view' (not 'roles.view')
    const user = {
      id: 'user-1',
      roles: ['User'],
      permissions: ['users.view'],
    };

    const tree = await service.buildTree('menu-1', user);

    expect(tree).toBeDefined();
    expect(tree.length).toBe(1); // Root node 'Administration'
    expect(tree[0].children.length).toBe(1); // Only 'Users' is present, 'Roles' is filtered out!
    expect(tree[0].children[0].title).toBe('Users');
  });

  it('should allow Administrator to bypass all permission filters', async () => {
    mockMenuItemsService.findByMenuId.mockResolvedValue(mockItems);

    // Administrator session
    const user = {
      id: 'admin-1',
      roles: ['Administrator'],
      permissions: [], // No permissions explicitly defined, should bypass
    };

    const tree = await service.buildTree('menu-1', user);

    expect(tree).toBeDefined();
    expect(tree.length).toBe(1); // Root
    expect(tree[0].children.length).toBe(2); // Both children present
    expect(tree[0].children[0].title).toBe('Users');
    expect(tree[0].children[1].title).toBe('Roles');
  });
});
