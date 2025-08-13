import { Test, TestingModule } from '@nestjs/testing';
import { FilesService } from './files.service';
import { PrismaService } from '../../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { FileSource, FileState } from '@prisma/client';
import * as fs from 'fs/promises';
import { join } from 'path';

jest.mock('fs/promises');

describe('FilesService', () => {
  let service: FilesService;

  const mockUploadsPath = '/test/uploads';
  const mockTenantId = 1;
  const mockUserId = 1;

  const mockPrismaService = {
    file: {
      create: jest.fn(),
      createMany: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
    $transaction: jest.fn((callback) => callback(mockPrismaService)),
  };

  const mockConfigService = {
    get: jest.fn().mockReturnValue(mockUploadsPath),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FilesService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<FilesService>(FilesService);

    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  describe('getFilePath', () => {
    it('should return correct file path', () => {
      const filename = 'test.jpg';
      const expectedPath = join(
        mockUploadsPath,
        mockTenantId.toString(),
        filename,
      );

      const result = service.getFilePath(filename, mockTenantId);

      expect(result).toBe(expectedPath);
    });
  });

  describe('createFileRecord', () => {
    const mockFile = {
      filename: 'test.jpg',
      originalname: 'original.jpg',
      mimetype: 'image/jpeg',
      size: 1024,
    } as Express.Multer.File;

    const mockFileResponse = {
      id: 1,
      filename: mockFile.filename,
      originalName: mockFile.originalname,
      mimeType: mockFile.mimetype,
      path: join(mockUploadsPath, mockTenantId.toString(), mockFile.filename),
      size: mockFile.size,
      source: FileSource.LOCAL,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it('should create a file record successfully', async () => {
      mockPrismaService.file.create.mockResolvedValue(mockFileResponse);

      const result = await service.createFileRecord(
        mockFile,
        mockTenantId,
        mockUserId,
      );

      expect(result).toEqual(mockFileResponse);
      expect(mockPrismaService.file.create).toHaveBeenCalledWith({
        data: {
          filename: mockFile.filename,
          originalName: mockFile.originalname,
          mimeType: mockFile.mimetype,
          size: mockFile.size,
          path: join(
            mockUploadsPath,
            mockTenantId.toString(),
            mockFile.filename,
          ),
          source: FileSource.LOCAL,
          state: FileState.PENDING,
          tenantId: mockTenantId,
          userId: mockUserId,
        },
        select: {
          id: true,
          filename: true,
          originalName: true,
          mimeType: true,
          path: true,
          size: true,
          source: true,
          createdAt: true,
          updatedAt: true,
        },
      });
    });

    it('should throw error when database operation fails', async () => {
      const error = new Error('Database error');
      mockPrismaService.file.create.mockRejectedValue(error);

      await expect(
        service.createFileRecord(mockFile, mockTenantId, mockUserId),
      ).rejects.toThrow(error);
    });
  });

  describe('createBatchFileRecords', () => {
    const mockFiles = [
      {
        filename: 'test1.jpg',
        originalname: 'original1.jpg',
        mimetype: 'image/jpeg',
        size: 1024,
      },
      {
        filename: 'test2.jpg',
        originalname: 'original2.jpg',
        mimetype: 'image/jpeg',
        size: 2048,
      },
    ] as Express.Multer.File[];

    const mockFileResponses = mockFiles.map((file, index) => ({
      id: index + 1,
      filename: file.filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      path: join(mockUploadsPath, mockTenantId.toString(), file.filename),
      size: file.size,
      source: FileSource.LOCAL,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    it('should create multiple file records successfully', async () => {
      mockPrismaService.file.findMany.mockResolvedValue(mockFileResponses);

      const result = await service.createBatchFileRecords(
        mockFiles,
        mockTenantId,
        mockUserId,
      );

      expect(result).toEqual(mockFileResponses);
      expect(mockPrismaService.file.createMany).toHaveBeenCalled();
      expect(mockPrismaService.file.findMany).toHaveBeenCalled();
    });

    it('should throw error when batch creation fails', async () => {
      const error = new Error('Database error');
      mockPrismaService.$transaction.mockRejectedValue(error);

      await expect(
        service.createBatchFileRecords(mockFiles, mockTenantId, mockUserId),
      ).rejects.toThrow(error);
    });
  });

  describe('listFiles', () => {
    const defaultPaginationOptions = {
      page: 1,
      limit: 10,
      sortBy: 'createdAt',
      sortOrder: 'desc' as const,
    };

    const mockFiles = [
      {
        id: 1,
        filename: 'test1.jpg',
        originalName: 'test1.jpg',
        mimeType: 'image/jpeg',
        path: '/path/to/file1',
        size: 1024,
        source: FileSource.LOCAL,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 2,
        filename: 'test2.jpg',
        originalName: 'test2.jpg',
        mimeType: 'image/jpeg',
        path: '/path/to/file2',
        size: 2048,
        source: FileSource.LOCAL,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    it('should return paginated files with default options', async () => {
      const totalFiles = 15;
      mockPrismaService.file.findMany.mockResolvedValue(mockFiles);
      mockPrismaService.file.count.mockResolvedValue(totalFiles);

      const result = await service.listFiles(
        mockTenantId,
        defaultPaginationOptions,
      );

      expect(result).toEqual({
        files: mockFiles,
        total: totalFiles,
        totalPages: 2,
      });

      expect(mockPrismaService.file.findMany).toHaveBeenCalledWith({
        where: {
          tenantId: mockTenantId,
          isActive: true,
        },
        select: {
          id: true,
          filename: true,
          originalName: true,
          mimeType: true,
          path: true,
          size: true,
          source: true,
          createdAt: true,
          updatedAt: true,
        },
        skip: 0,
        take: defaultPaginationOptions.limit,
        orderBy: {
          [defaultPaginationOptions.sortBy]: defaultPaginationOptions.sortOrder,
        },
      });

      expect(mockPrismaService.file.count).toHaveBeenCalledWith({
        where: {
          tenantId: mockTenantId,
          isActive: true,
        },
      });
    });

    it('should handle custom pagination and sorting', async () => {
      const customOptions = {
        page: 2,
        limit: 5,
        sortBy: 'originalName',
        sortOrder: 'asc' as const,
      };

      mockPrismaService.file.findMany.mockResolvedValue(mockFiles);
      mockPrismaService.file.count.mockResolvedValue(15);

      await service.listFiles(mockTenantId, customOptions);

      expect(mockPrismaService.file.findMany).toHaveBeenCalledWith({
        where: {
          tenantId: mockTenantId,
          isActive: true,
        },
        select: {
          id: true,
          filename: true,
          originalName: true,
          mimeType: true,
          path: true,
          size: true,
          source: true,
          createdAt: true,
          updatedAt: true,
        },
        skip: 5, // (page - 1) * limit
        take: customOptions.limit,
        orderBy: {
          [customOptions.sortBy]: customOptions.sortOrder,
        },
      });
    });

    it('should handle empty result set', async () => {
      mockPrismaService.file.findMany.mockResolvedValue([]);
      mockPrismaService.file.count.mockResolvedValue(0);

      const result = await service.listFiles(
        mockTenantId,
        defaultPaginationOptions,
      );

      expect(result).toEqual({
        files: [],
        total: 0,
        totalPages: 0,
      });
    });

    it('should calculate total pages correctly', async () => {
      const testCases = [
        { total: 0, limit: 10, expectedPages: 0 },
        { total: 5, limit: 10, expectedPages: 1 },
        { total: 10, limit: 10, expectedPages: 1 },
        { total: 11, limit: 10, expectedPages: 2 },
        { total: 20, limit: 10, expectedPages: 2 },
        { total: 21, limit: 10, expectedPages: 3 },
      ];

      for (const testCase of testCases) {
        mockPrismaService.file.findMany.mockResolvedValue([]);
        mockPrismaService.file.count.mockResolvedValue(testCase.total);

        const result = await service.listFiles(mockTenantId, {
          ...defaultPaginationOptions,
          limit: testCase.limit,
        });

        expect(result.totalPages).toBe(testCase.expectedPages);
      }
    });

    it('should handle database errors', async () => {
      const error = new Error('Database error');
      mockPrismaService.file.findMany.mockRejectedValue(error);

      await expect(
        service.listFiles(mockTenantId, defaultPaginationOptions),
      ).rejects.toThrow(error);
    });

    it('should execute findMany and count in parallel', async () => {
      const findManyPromise = Promise.resolve(mockFiles);
      const countPromise = Promise.resolve(15);

      mockPrismaService.file.findMany.mockReturnValue(findManyPromise);
      mockPrismaService.file.count.mockReturnValue(countPromise);

      const promiseAll = jest.spyOn(Promise, 'all');

      await service.listFiles(mockTenantId, defaultPaginationOptions);

      expect(promiseAll).toHaveBeenCalledWith([findManyPromise, countPromise]);
    });
  });

  describe('getFileDetails', () => {
    const mockFile = {
      id: 1,
      filename: 'test.jpg',
      createdBy: {
        id: mockUserId,
        name: 'Test User',
        email: 'test@example.com',
      },
    };

    it('should return file details', async () => {
      mockPrismaService.file.findFirst.mockResolvedValue(mockFile);

      const result = await service.getFileDetails('test.jpg', mockTenantId);

      expect(result).toEqual(mockFile);
      expect(mockPrismaService.file.findFirst).toHaveBeenCalledWith({
        where: {
          filename: 'test.jpg',
          tenantId: mockTenantId,
          isActive: true,
        },
        include: {
          createdBy: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });
    });

    it('should throw error when file not found', async () => {
      mockPrismaService.file.findFirst.mockResolvedValue(null);

      await expect(
        service.getFileDetails('nonexistent.jpg', mockTenantId),
      ).rejects.toThrow('File not found');
    });
  });

  describe('updateFileState', () => {
    const mockFileId = 1;
    const mockState = FileState.PROCESSED;
    const mockMetadata = { processed: true };

    it('should update file state successfully', async () => {
      const mockUpdatedFile = {
        id: mockFileId,
        state: mockState,
        metadata: mockMetadata,
      };

      mockPrismaService.file.update.mockResolvedValue(mockUpdatedFile);

      const result = await service.updateFileState(
        mockFileId,
        mockState,
        mockMetadata,
      );

      expect(result).toEqual(mockUpdatedFile);
      expect(mockPrismaService.file.update).toHaveBeenCalledWith({
        where: { id: mockFileId },
        data: {
          state: mockState,
          metadata: mockMetadata,
          updatedAt: expect.any(Date),
        },
      });
    });

    it('should throw error when update fails', async () => {
      const error = new Error('Database error');
      mockPrismaService.file.update.mockRejectedValue(error);

      await expect(
        service.updateFileState(mockFileId, mockState),
      ).rejects.toThrow(error);
    });
  });

  describe('deleteFile', () => {
    it('should delete file successfully', async () => {
      (fs.unlink as jest.Mock).mockResolvedValue(undefined);

      await service.deleteFile('test.jpg', mockTenantId);

      expect(fs.unlink).toHaveBeenCalledWith(
        join(mockUploadsPath, mockTenantId.toString(), 'test.jpg'),
      );
    });

    it('should handle deletion errors gracefully', async () => {
      const error = new Error('File system error');
      (fs.unlink as jest.Mock).mockRejectedValue(error);

      // Should not throw error
      await service.deleteFile('test.jpg', mockTenantId);

      expect(fs.unlink).toHaveBeenCalled();
    });
  });
});
