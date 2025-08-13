import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';

describe('AppController', () => {
  let appController: AppController;
  let appService: AppService;
  
  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule],
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
    appService = app.get<AppService>(AppService);
  });

  describe('healthCheck', () => {
    it('should return health status', async () => {
      const mockResponse = {
        status: 'ok',
        timestamp: new Date().toISOString(),
        database: 'connected',
      };

      jest.spyOn(appService, 'getHealthStatus').mockResolvedValue(mockResponse);

      const result = await appController.healthCheck();
      expect(result).toEqual(mockResponse);
    });

    it('should return error if database is not connected', async () => {
      const mockErrorResponse = {
        status: 'error',
        timestamp: new Date().toISOString(),
        database: 'disconnected',
        error: 'Database connection failed'
      };

      jest.spyOn(appService, 'getHealthStatus').mockResolvedValue(mockErrorResponse);

      const result = await appController.healthCheck();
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
      const result = appController.getVersion();
      expect(result).toEqual({
        version: expect.any(String),
        environment: expect.any(String),
      });
    });
  });
});
