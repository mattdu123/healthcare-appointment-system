import { Test, TestingModule } from '@nestjs/testing';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';

describe('AppService', () => {
  let appService: AppService;
  let prismaService: PrismaService;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      providers: [
        AppService,
        {
          provide: PrismaService,
          useValue: {
            $queryRaw: jest.fn(),
          },
        },
      ],
    }).compile();

    appService = app.get<AppService>(AppService);
    prismaService = app.get<PrismaService>(PrismaService);
  });

  describe('getHealthStatus', () => {
    it('should return connected status when database is up', async () => {
      jest.spyOn(prismaService, '$queryRaw').mockResolvedValue([1]);

      const result = await appService.getHealthStatus();
      expect(result).toEqual({
        status: 'ok',
        timestamp: expect.any(String),
        database: 'connected',
      });
    });

    it('should return error status when database is down', async () => {
      jest.spyOn(prismaService, '$queryRaw').mockRejectedValue(
        new Error('Connection failed')
      );

      const result = await appService.getHealthStatus();
      expect(result).toEqual({
        status: 'error',
        timestamp: expect.any(String),
        database: 'disconnected',
        error: expect.any(String),
      });
    });
  });

  describe('getVersion', () => {
    it('should return version information', () => {
      const result = appService.getVersion();
      expect(result).toEqual({
        version: expect.any(String),
        environment: expect.any(String),
      });
    });
  });
});
