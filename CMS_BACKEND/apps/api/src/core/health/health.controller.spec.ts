import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { HealthCheckService } from '@nestjs/terminus';
import { PrismaService } from '../../shared/prisma.service';

describe('HealthController', () => {
  let controller: HealthController;

  const mockPrisma = {
    client: {
      $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
    },
  };

  const mockHealthService = {
    check: jest.fn().mockImplementation(async (indicators: (() => any)[]) => {
      const details: Record<string, any> = {};
      for (const indicator of indicators) {
        const result = await indicator();
        Object.assign(details, result);
      }
      return {
        status: 'ok',
        info: details,
        error: {},
        details,
      };
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        { provide: HealthCheckService, useValue: mockHealthService },
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should perform database and system health check', async () => {
    const result = await controller.check();
    expect(result.status).toBe('ok');
    expect(result.details.database.status).toBe('up');
    expect(result.details.memory.status).toBe('up');
    expect(result.details.system.status).toBe('up');
  });
});
