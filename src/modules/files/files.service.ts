import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { join } from 'path';
import { PrismaService } from '../../prisma/prisma.service';
import { FileSource, FileState } from '@prisma/client';
import { InputJsonValue } from '@prisma/client/runtime/library';
import * as fs from 'fs/promises';
import { FileResponseDto } from './dto';
import { Prisma } from '@prisma/client';
interface PaginationOptions {
  page: number;
  limit: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  search?: string;
}

@Injectable()
export class FilesService {
  private readonly uploadsPath: string;

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService
  ) {
    this.uploadsPath =
      this.configService.get<string>('files.uploadPath') ||
      '/usr/src/app/uploads';
  }

  getFilePath(filename: string): string {
    return join(this.uploadsPath, filename);
  }

  async createFileRecord(
    file: Express.Multer.File,
    userId: string
  ): Promise<FileResponseDto> {
    const user = await this.prisma.user.findFirst({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('User record not found for this user');
    }

    return await this.prisma.file.create({
      data: {
        filename: file.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        path: join(this.uploadsPath, file.filename),
        source: FileSource.LOCAL,
        state: FileState.PENDING,
        userId: user.id,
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
  }

  async createBatchFileRecords(files: Express.Multer.File[], userId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('Requester record not found for this user');
    }

    return await this.prisma.$transaction(async (prisma) => {
      const fileData = files.map((file) => ({
        filename: file.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        path: join(this.uploadsPath, file.filename),
        source: FileSource.LOCAL,
        state: FileState.PENDING,
        userId: user.id,
      }));

      await prisma.file.createMany({
        data: fileData,
      });

      return await prisma.file.findMany({
        where: {
          filename: {
            in: files.map((file) => file.filename),
          },
          userId: user.id,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    });
  }

  async listFiles(options: PaginationOptions) {
    const skip = (options.page - 1) * options.limit;
    let fileWhereClause: Prisma.FileWhereInput = {};

    if (options.search) {
      fileWhereClause = {
        OR: [
          { filename: { contains: options.search, mode: 'insensitive' } },
          { originalName: { contains: options.search, mode: 'insensitive' } },
        ],
      };
    }

    const [files, total] = await Promise.all([
      this.prisma.file.findMany({
        where: {
          isActive: true,
          ...fileWhereClause,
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
        skip,
        take: options.limit,
        orderBy: {
          [options.sortBy]: options.sortOrder,
        },
      }),
      this.prisma.file.count({
        where: {
          isActive: true,
        },
      }),
    ]);

    const totalPages = Math.ceil(total / options.limit);

    return {
      files,
      total,
      totalPages,
    };
  }

  async getFileDetails(filename: string, userId: string) {
    const file = await this.prisma.file.findFirst({
      where: {
        filename,
        userId: userId,
        isActive: true,
      },
      include: {
        createdBy: {
          select: {
            id: true,
          },
        },
      },
    });

    if (!file) {
      throw new Error('File not found');
    }

    return file;
  }

  async updateFileState(
    id: number,
    state: FileState,
    metadata?: InputJsonValue
  ) {
    return this.prisma.file.update({
      where: { id },
      data: {
        state,
        metadata: metadata,
        updatedAt: new Date(),
      },
    });
  }

  async deleteFile(filename: string): Promise<void> {
    try {
      const filePath = this.getFilePath(filename);
      await fs.unlink(filePath);
    } catch (error) {
      console.error(`Failed to delete file ${filename}:`, error);
    }
  }
}
