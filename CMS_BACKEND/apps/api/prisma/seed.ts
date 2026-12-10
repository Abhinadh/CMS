import { PrismaClient, Status, MenuType, MenuStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { existsSync } from 'fs';
import { resolve } from 'path';

// `pnpm --filter api run prisma:seed` runs from apps/api. Load the workspace
// env file explicitly so the seed uses the same DATABASE_URL as the API.
const workspaceEnvPath = resolve(__dirname, '../../.env');
if (!process.env.DATABASE_URL && existsSync(workspaceEnvPath)) {
  process.loadEnvFile(workspaceEnvPath);
}

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const permissionsList = [
    // Users
    { name: 'users.create', description: 'Create users', resource: 'users', action: 'create' },
    { name: 'users.read', description: 'Read users', resource: 'users', action: 'read' },
    { name: 'users.update', description: 'Update users', resource: 'users', action: 'update' },
    { name: 'users.delete', description: 'Delete users', resource: 'users', action: 'delete' },
    // Roles
    { name: 'roles.create', description: 'Create roles', resource: 'roles', action: 'create' },
    { name: 'roles.read', description: 'Read roles', resource: 'roles', action: 'read' },
    { name: 'roles.update', description: 'Update roles', resource: 'roles', action: 'update' },
    { name: 'roles.delete', description: 'Delete roles', resource: 'roles', action: 'delete' },
    // Permissions
    { name: 'permissions.read', description: 'Read permissions', resource: 'permissions', action: 'read' },
    { name: 'admin.access', description: 'Access the admin console panel', resource: 'system', action: 'access' },
    // Settings & Modules
    { name: 'settings.read', description: 'Read settings', resource: 'settings', action: 'read' },
    { name: 'settings.create', description: 'Create settings', resource: 'settings', action: 'create' },
    { name: 'settings.update', description: 'Update settings', resource: 'settings', action: 'update' },
    { name: 'settings.delete', description: 'Delete settings', resource: 'settings', action: 'delete' },
    { name: 'modules.read', description: 'Read modules', resource: 'modules', action: 'read' },
    { name: 'modules.create', description: 'Create modules', resource: 'modules', action: 'create' },
    { name: 'modules.update', description: 'Update modules', resource: 'modules', action: 'update' },
    // Logs
    { name: 'audit.read', description: 'Read audit logs', resource: 'audit', action: 'read' },
    { name: 'activity.read', description: 'Read activity logs', resource: 'activity', action: 'read' },
    // Feature flags & System configs
    { name: 'featureflags.read', description: 'Read feature flags', resource: 'featureflags', action: 'read' },
    { name: 'featureflags.create', description: 'Create feature flags', resource: 'featureflags', action: 'create' },
    { name: 'featureflags.update', description: 'Update feature flags', resource: 'featureflags', action: 'update' },
    { name: 'featureflags.delete', description: 'Delete feature flags', resource: 'featureflags', action: 'delete' },
    { name: 'system.read', description: 'Read system configs', resource: 'system', action: 'read' },
    { name: 'system.create', description: 'Create system configs', resource: 'system', action: 'create' },
    { name: 'system.update', description: 'Update system configs', resource: 'system', action: 'update' },
    { name: 'system.delete', description: 'Delete system configs', resource: 'system', action: 'delete' },
    // Metadata Engine
    { name: 'collections.create', description: 'Create metadata collections', resource: 'collections', action: 'create' },
    { name: 'collections.read', description: 'Read metadata collections', resource: 'collections', action: 'read' },
    { name: 'collections.update', description: 'Update metadata collections', resource: 'collections', action: 'update' },
    { name: 'collections.delete', description: 'Delete metadata collections', resource: 'collections', action: 'delete' },
    { name: 'fields.create', description: 'Create collection fields', resource: 'fields', action: 'create' },
    { name: 'fields.read', description: 'Read collection fields', resource: 'fields', action: 'read' },
    { name: 'fields.update', description: 'Update collection fields', resource: 'fields', action: 'update' },
    { name: 'fields.delete', description: 'Delete collection fields', resource: 'fields', action: 'delete' },
    { name: 'relationships.create', description: 'Create relationships', resource: 'relationships', action: 'create' },
    { name: 'relationships.read', description: 'Read relationships', resource: 'relationships', action: 'read' },
    { name: 'relationships.delete', description: 'Delete relationships', resource: 'relationships', action: 'delete' },
    { name: 'validations.create', description: 'Create validations', resource: 'validations', action: 'create' },
    { name: 'validations.read', description: 'Read validations', resource: 'validations', action: 'read' },
    { name: 'validations.delete', description: 'Delete validations', resource: 'validations', action: 'delete' },
    // Schema Builder
    { name: 'schemabuilder.build', description: 'Build/Rebuild schemas', resource: 'schemabuilder', action: 'build' },
    { name: 'schemabuilder.rebuild', description: 'Rebuild schemas (destructive)', resource: 'schemabuilder', action: 'rebuild' },
    { name: 'schemabuilder.read', description: 'Read schema build status and preview', resource: 'schemabuilder', action: 'read' },
    // Dynamic Content & Forms
    { name: 'read:content', description: 'Read dynamic content', resource: 'content', action: 'read' },
    { name: 'create:content', description: 'Create dynamic content', resource: 'content', action: 'create' },
    { name: 'update:content', description: 'Update dynamic content', resource: 'content', action: 'update' },
    { name: 'delete:content', description: 'Delete dynamic content', resource: 'content', action: 'delete' },
    { name: 'read:forms', description: 'Can fetch form layout schemas', resource: 'forms', action: 'read' },
    { name: 'forms.create', description: 'Create form schemas', resource: 'forms', action: 'create' },
    { name: 'forms.read', description: 'Read form schemas', resource: 'forms', action: 'read' },
    { name: 'forms.update', description: 'Update form schemas', resource: 'forms', action: 'update' },
    { name: 'forms.delete', description: 'Delete form schemas', resource: 'forms', action: 'delete' },
    { name: 'menus.create', description: 'Create menus', resource: 'menus', action: 'create' },
    { name: 'menus.read', description: 'Read menus', resource: 'menus', action: 'read' },
    { name: 'menus.update', description: 'Update menus', resource: 'menus', action: 'update' },
    { name: 'menus.delete', description: 'Delete menus', resource: 'menus', action: 'delete' },
    { name: 'uploads.write', description: 'Upload media files', resource: 'uploads', action: 'write' },
    { name: 'uploads.read', description: 'Read media files', resource: 'uploads', action: 'read' },
    { name: 'mail.send', description: 'Send email using the CMS mail service', resource: 'mail', action: 'send' },
    { name: 'users.assign_roles', description: 'Assign roles to users', resource: 'users', action: 'assign_roles' },
  ];

  const dbPermissions = [];
  for (const perm of permissionsList) {
    const dbPerm = await prisma.permission.upsert({
      where: { name: perm.name },
      update: {},
      create: {
        name: perm.name,
        description: perm.description,
        resource: perm.resource,
        action: perm.action,
        status: Status.ACTIVE,
        version: 1,
      },
    });
    dbPermissions.push(dbPerm);
  }
  console.log(`Seeded ${dbPermissions.length} permissions.`);

  const adminRole = await prisma.role.upsert({
    where: { name: 'Administrator' },
    update: {},
    create: {
      name: 'Administrator',
      description: 'Super user with all system capabilities',
      status: Status.ACTIVE,
      version: 1,
    },
  });
  console.log('Seeded Administrator role.');

  const portalAdminRole = await prisma.role.upsert({
    where: { name: 'Admin' },
    update: {},
    create: {
      name: 'Admin',
      description: 'System Admin with overall control and different UI',
      status: Status.ACTIVE,
      version: 1,
    },
  });
  console.log('Seeded Admin role.');

  for (const perm of dbPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: adminRole.id,
          permissionId: perm.id,
        },
      },
      update: {},
      create: {
        roleId: adminRole.id,
        permissionId: perm.id,
        status: Status.ACTIVE,
        version: 1,
      },
    });

    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: portalAdminRole.id,
          permissionId: perm.id,
        },
      },
      update: {},
      create: {
        roleId: portalAdminRole.id,
        permissionId: perm.id,
        status: Status.ACTIVE,
        version: 1,
      },
    });
  }
  console.log('Linked all permissions to Administrator and Admin roles.');

  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!adminPassword) {
    throw new Error('SEED_ADMIN_PASSWORD environment variable is required to run database seeds.');
  }
  const passwordHash = await bcrypt.hash(adminPassword, 10);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@vista.com' },
    update: {
      passwordHash,
    },
    create: {
      email: 'admin@vista.com',
      passwordHash,
      firstName: 'System',
      lastName: 'Administrator',
      status: Status.ACTIVE,
      version: 1,
    },
  });
  console.log(`Seeded admin user: ${adminUser.email}`);

  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: adminUser.id,
        roleId: adminRole.id,
      },
    },
    update: {},
    create: {
      userId: adminUser.id,
      roleId: adminRole.id,
      status: Status.ACTIVE,
      version: 1,
    },
  });
  console.log('Assigned admin user to Administrator role.');

  const portalAdminUser = await prisma.user.upsert({
    where: { email: 'adminportal@vista.com' },
    update: {
      passwordHash: await bcrypt.hash('adminpassword123', 10),
    },
    create: {
      email: 'adminportal@vista.com',
      passwordHash: await bcrypt.hash('adminpassword123', 10),
      firstName: 'Portal',
      lastName: 'Admin',
      status: Status.ACTIVE,
      version: 1,
    },
  });
  console.log(`Seeded admin portal user: ${portalAdminUser.email}`);

  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: portalAdminUser.id,
        roleId: portalAdminRole.id,
      },
    },
    update: {},
    create: {
      userId: portalAdminUser.id,
      roleId: portalAdminRole.id,
      status: Status.ACTIVE,
      version: 1,
    },
  });
  console.log('Assigned admin portal user to Admin role.');

  const cmsModulesList = [
    { name: 'Metadata Engine', slug: 'metadata-engine', description: 'Define custom models and document structures dynamically', icon: 'Database' },
    { name: 'Form Builder', slug: 'form-builder', description: 'Design custom forms and input logic', icon: 'FileSpreadsheet' },
    { name: 'Workflow Builder', slug: 'workflow-builder', description: 'Build business process workflows', icon: 'GitMerge' },
    { name: 'Dashboard Builder', slug: 'dashboard-builder', description: 'Configure dynamic analytics dashboards', icon: 'LayoutDashboard' },
    { name: 'Report Builder', slug: 'report-builder', description: 'Design operational reports and PDF exports', icon: 'FileText' },
    { name: 'Menu Builder', slug: 'menu-builder', description: 'Configure portal navigation dynamically', icon: 'Menu' },
    { name: 'Permission Engine', slug: 'permission-engine', description: 'Establish dynamic field and record level permissions', icon: 'ShieldAlert' },
  ];

  const dbModules = [];
  for (const mod of cmsModulesList) {
    const dbMod = await prisma.cmsModule.upsert({
      where: { slug: mod.slug },
      update: {},
      create: {
        name: mod.name,
        slug: mod.slug,
        description: mod.description,
        icon: mod.icon,
        status: Status.ACTIVE,
        version: 1,
      },
    });
    dbModules.push(dbMod);
  }
  console.log(`Seeded ${dbModules.length} CMS modules.`);

  const currentNavs = await prisma.cmsNavigation.count({ where: { deletedAt: null } });
  if (currentNavs === 0) {
    const navItems = [
      { label: 'Dashboard', path: '/dashboard', icon: 'LayoutDashboard', order: 0 },
      { label: 'User Management', path: '/users', icon: 'Users', order: 10 },
      { label: 'Role Management', path: '/roles', icon: 'Shield', order: 20 },
      { label: 'CMS Modules', path: '/modules', icon: 'Blocks', order: 30 },
      { label: 'System Configuration', path: '/system', icon: 'Settings', order: 40 },
      { label: 'Audit Logs', path: '/logs', icon: 'History', order: 50 },
    ];

    for (const nav of navItems) {
      await prisma.cmsNavigation.create({
        data: {
          label: nav.label,
          path: nav.path,
          icon: nav.icon,
          order: nav.order,
          status: Status.ACTIVE,
          version: 1,
        },
      });
    }
    console.log('Seeded standard portal navigation links.');
  }

  const featureFlags = [
    { key: 'enable_workflow_builder', description: 'Activate visual workflow automation canvas', isEnabled: true },
    { key: 'enable_report_builder', description: 'Activate PDF export layouts and custom queries', isEnabled: false },
    { key: 'enable_dark_mode', description: 'Enable system-wide dark mode', isEnabled: true },
  ];

  for (const flag of featureFlags) {
    await prisma.featureFlag.upsert({
      where: { key: flag.key },
      update: {},
      create: {
        key: flag.key,
        description: flag.description,
        isEnabled: flag.isEnabled,
        status: Status.ACTIVE,
        version: 1,
      },
    });
  }
  console.log('Seeded default feature flags.');

  const systemConfigs = [
    { key: 'session_timeout_minutes', value: '1440', description: 'Session timeout duration' },
    { key: 'allow_user_registration', value: 'false', description: 'Toggles open self-registration' },
    { key: 'cors_allowed_origins', value: '*', description: 'Comma-separated CORS allowed origins (e.g. http://localhost:3000) or * for all' },
  ];

  for (const config of systemConfigs) {
    await prisma.systemConfiguration.upsert({
      where: { key: config.key },
      update: {},
      create: {
        key: config.key,
        value: config.value,
        description: config.description,
        status: Status.ACTIVE,
        version: 1,
      },
    });
  }
  console.log('Seeded system configurations.');

  // Seed admin-sidebar Menu and MenuItems
  const adminSidebarMenu = await prisma.cmsMenu.upsert({
    where: { slug: 'admin-sidebar' },
    update: {},
    create: {
      name: 'Admin Sidebar Menu',
      slug: 'admin-sidebar',
      description: 'Dynamic navigation options for the admin panel',
      menuType: MenuType.CMS,
      isDefault: true,
      status: MenuStatus.ACTIVE,
      version: 1,
    },
  });
  console.log('Seeded admin-sidebar menu.');

  const defaultMenuItems = [
    { title: 'Overview', route: '/admin', icon: 'LayoutDashboard', permissionCode: null, sortOrder: 0 },
    { title: 'User Manager', route: '/admin/settings/users', icon: 'Users', permissionCode: 'users.read', sortOrder: 10 },
    { title: 'Role Permissions Matrix', route: '/admin/settings/roles', icon: 'Shield', permissionCode: 'roles.read', sortOrder: 20 },
    { title: 'Schema & Table Builder', route: '/admin/schema', icon: 'Sliders', permissionCode: 'schemabuilder.read', sortOrder: 30 },
    { title: 'Visual Page Builder', route: '/admin/builder', icon: 'Sparkles', permissionCode: 'settings.read', sortOrder: 35 },
    { title: 'Content Manager', route: '/admin/content', icon: 'Database', permissionCode: 'read:content', sortOrder: 40 },
    { title: 'Menu Builder', route: '/admin/menus', icon: 'Menu', permissionCode: 'navigation.read', sortOrder: 50 },
    { title: 'Form Builder', route: '/admin/forms', icon: 'FileText', permissionCode: 'read:forms', sortOrder: 60 },
    { title: 'CMS Modules', route: '/admin/modules', icon: 'Blocks', permissionCode: 'modules.read', sortOrder: 70 },
    { title: 'System Configurations', route: '/admin/settings/system', icon: 'Settings', permissionCode: 'settings.read', sortOrder: 80 },
    { title: 'Audit Logs Inspector', route: '/admin/audit', icon: 'History', permissionCode: 'audit.read', sortOrder: 90 },
  ];

  // To prevent duplicate menu items on repeated seeds, delete existing menu items for admin-sidebar and recreate them
  await prisma.cmsMenuItem.deleteMany({
    where: { menuId: adminSidebarMenu.id },
  });

  for (const item of defaultMenuItems) {
    await prisma.cmsMenuItem.create({
      data: {
        menuId: adminSidebarMenu.id,
        title: item.title,
        route: item.route,
        icon: item.icon,
        permissionCode: item.permissionCode,
        sortOrder: item.sortOrder,
        isVisible: true,
        isExternal: false,
        status: MenuStatus.ACTIVE,
        version: 1,
      },
    });
  }
  console.log('Seeded standard admin-sidebar menu items.');

  console.log('Database seeding finished successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
