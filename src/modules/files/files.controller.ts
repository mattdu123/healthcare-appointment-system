import {
  Controller,
  Get,
  Post,
  UseInterceptors,
  UploadedFiles,
  // Param,
  // Res,
  HttpException,
  HttpStatus,
  Req,
  UploadedFile,
  Query,
  DefaultValuePipe,
  ParseIntPipe,
} from '@nestjs/common';
import { FilesInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { Request } from 'express';
// import { Response, Request } from 'express';
import { FilesService } from './files.service';
import {
  ApiTags,
  ApiConsumes,
  ApiBody,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiQuery,
} from '@nestjs/swagger';
// import { createReadStream } from 'fs';
import { ConfigService } from '@nestjs/config';
import {
  UploadFileOneDto,
  UploadFileManyDto,
  UploadFileOneResponseDto,
  UploadFileManyResponseDto,
  ListFilesResponseDto,
} from './dto';
import {
  BadRequestResponseDto,
  InternalServerErrorResponseDto,
  UnauthorizedResponseDto,
} from '../common/dto';

interface RequestWithUser extends Request {
  user: {
    id: string;
  };
}

@ApiTags('Files')
@Controller('files')
export class FilesController {
  constructor(
    private readonly filesService: FilesService,
    private readonly configService: ConfigService
  ) {}

  @Post('upload-one')
  @ApiOperation({ summary: 'Upload a single file' })
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('access-token')
  @ApiBody({
    description: 'The file to upload',
    type: UploadFileOneDto,
  })
  @ApiResponse({
    status: 200,
    description: 'The file was uploaded successfully',
    type: UploadFileOneResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'No file uploaded or invalid file type',
    type: BadRequestResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
    type: UnauthorizedResponseDto,
  })
  @ApiResponse({
    status: 500,
    description: 'Failed to create file record',
    type: InternalServerErrorResponseDto,
  })
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Req() req: RequestWithUser
  ): Promise<UploadFileOneResponseDto> {
    if (!file) {
      throw new HttpException(
        {
          statusCode: HttpStatus.BAD_REQUEST,
          error: 'Bad Request',
          message: 'No file uploaded',
        },
        HttpStatus.BAD_REQUEST
      );
    }

    const allowedMimeTypes =
      this.configService.get<string[]>('files.allowedMimeTypes') || [];
    const isValidMimeType = allowedMimeTypes.some((pattern) =>
      new RegExp(pattern).test(file.mimetype)
    );

    if (!isValidMimeType) {
      await this.filesService.deleteFile(file.filename);
      throw new HttpException(
        {
          statusCode: HttpStatus.BAD_REQUEST,
          error: 'Bad Request',
          message: 'Invalid file type. Only allowed file types are permitted.',
        },
        HttpStatus.BAD_REQUEST
      );
    }

    try {
      const fileRecord = await this.filesService.createFileRecord(
        file,
        req.user.id
      );

      return {
        success: true,
        file: fileRecord,
      };
    } catch (error) {
      await this.filesService.deleteFile(file.filename);
      throw new HttpException(
        {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Internal Server Error',
          message: 'Failed to create file record',
          details: {
            error: error instanceof Error ? error.message : 'Unknown error',
          },
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Post('upload-many')
  @ApiOperation({ summary: 'Upload multiple files' })
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth('access-token')
  @ApiBody({
    description: 'The files to upload',
    type: UploadFileManyDto,
  })
  @ApiResponse({
    status: 200,
    description: 'Files were uploaded successfully',
    type: UploadFileManyResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'No files uploaded or invalid file types',
    type: BadRequestResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
    type: UnauthorizedResponseDto,
  })
  @ApiResponse({
    status: 500,
    description: 'Failed to create file records',
    type: InternalServerErrorResponseDto,
  })
  @UseInterceptors(FilesInterceptor('files'))
  async uploadFiles(
    @UploadedFiles() files: Express.Multer.File[],
    @Req() req: RequestWithUser
  ): Promise<UploadFileManyResponseDto> {
    if (!files || files.length === 0) {
      throw new HttpException(
        {
          statusCode: HttpStatus.BAD_REQUEST,
          error: 'Bad Request',
          message: 'No files uploaded',
        },
        HttpStatus.BAD_REQUEST
      );
    }

    const maxFiles = this.configService.get<number>('files.maxFiles') || 10;
    if (files.length > maxFiles) {
      throw new HttpException(
        {
          statusCode: HttpStatus.BAD_REQUEST,
          error: 'Bad Request',
          message: `Maximum number of files (${maxFiles}) exceeded`,
        },
        HttpStatus.BAD_REQUEST
      );
    }

    // Filter valid files
    const allowedMimeTypes =
      this.configService.get<string[]>('files.allowedMimeTypes') || [];
    const validFiles: Express.Multer.File[] = [];
    const invalidFiles: { file: Express.Multer.File; reason: string }[] = [];

    files.forEach((file) => {
      const isValidMimeType = allowedMimeTypes.some((pattern) =>
        new RegExp(pattern).test(file.mimetype)
      );

      if (isValidMimeType) {
        validFiles.push(file);
      } else {
        invalidFiles.push({
          file,
          reason: 'Invalid file type. Only allowed file types are permitted.',
        });
      }
    });

    if (validFiles.length === 0) {
      // Clean up all invalid files
      for (const { file } of invalidFiles) {
        await this.filesService.deleteFile(file.filename);
      }

      throw new HttpException(
        {
          statusCode: HttpStatus.BAD_REQUEST,
          error: 'Bad Request',
          message: 'No valid files to upload',
          details: {
            invalidFiles: invalidFiles.map(({ file, reason }) => ({
              name: file.originalname,
              reason,
            })),
          },
        },
        HttpStatus.BAD_REQUEST
      );
    }

    try {
      const fileRecords = await this.filesService.createBatchFileRecords(
        validFiles,
        req.user.id
      );

      // Clean up invalid files only on success
      for (const { file } of invalidFiles) {
        await this.filesService.deleteFile(file.filename);
      }

      return {
        success: true,
        files: fileRecords,
        invalidFiles:
          invalidFiles.length > 0
            ? invalidFiles.map(({ file, reason }) => ({
                name: file.originalname,
                reason,
              }))
            : undefined,
      };
    } catch (error) {
      // Clean up ALL files (both valid and invalid) if record creation fails
      for (const file of files) {
        await this.filesService.deleteFile(file.filename);
      }

      throw new HttpException(
        {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Internal Server Error',
          message: 'Failed to create file records',
          details: {
            error: error instanceof Error ? error.message : 'Unknown error',
          },
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Get()
  @ApiOperation({ summary: 'List all files' })
  @ApiBearerAuth('access-token')
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (starts from 1)',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of items per page',
    example: 25,
  })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    type: String,
    description: 'Sort field (createdAt, originalName, size)',
    example: 'createdAt',
  })
  @ApiQuery({
    name: 'sortOrder',
    required: false,
    type: String,
    enum: ['asc', 'desc'],
    description: 'Sort order',
    example: 'desc',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search query for file name',
  })
  @ApiResponse({
    status: 200,
    description: 'List of files retrieved successfully',
    type: ListFilesResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid pagination or sort parameters',
    type: BadRequestResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
    type: UnauthorizedResponseDto,
  })
  @ApiResponse({
    status: 500,
    description: 'Failed to list files',
    type: InternalServerErrorResponseDto,
  })
  async listFiles(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('sortBy', new DefaultValuePipe('createdAt')) sortBy: string,
    @Query('sortOrder', new DefaultValuePipe('desc')) sortOrder: string,
    @Query('search') search?: string
  ): Promise<ListFilesResponseDto> {
    try {
      // Validate pagination parameters
      if (page < 1) {
        throw new HttpException(
          {
            statusCode: HttpStatus.BAD_REQUEST,
            error: 'Bad Request',
            message: 'Page number must be greater than 0',
          },
          HttpStatus.BAD_REQUEST
        );
      }

      if (limit < 1 || limit > 100) {
        throw new HttpException(
          {
            statusCode: HttpStatus.BAD_REQUEST,
            error: 'Bad Request',
            message: 'Limit must be between 1 and 100',
          },
          HttpStatus.BAD_REQUEST
        );
      }

      // Validate sort parameters
      const allowedSortFields = ['createdAt', 'originalName', 'size'];
      if (!allowedSortFields.includes(sortBy)) {
        throw new HttpException(
          {
            statusCode: HttpStatus.BAD_REQUEST,
            error: 'Bad Request',
            message: `Sort field must be one of: ${allowedSortFields.join(', ')}`,
          },
          HttpStatus.BAD_REQUEST
        );
      }

      if (!['asc', 'desc'].includes(sortOrder.toLowerCase())) {
        throw new HttpException(
          {
            statusCode: HttpStatus.BAD_REQUEST,
            error: 'Bad Request',
            message: 'Sort order must be either "asc" or "desc"',
          },
          HttpStatus.BAD_REQUEST
        );
      }

      const { files, total, totalPages } = await this.filesService.listFiles({
        page,
        limit,
        sortBy,
        sortOrder: sortOrder.toLowerCase() as 'asc' | 'desc',
        search,
      });

      return {
        files,
        pagination: {
          currentPage: page,
          itemsPerPage: limit,
          totalItems: total,
          totalPages,
          hasNextPage: page < totalPages,
        },
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Internal Server Error',
          message: 'Failed to list files',
          details: {
            error: error instanceof Error ? error.message : 'Unknown error',
          },
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  // @Get(':filename')
  // @ApiBearerAuth('access-token')
  // @ApiHeader({
  //   name: 'x-tenant-id',
  //   description: 'The tenant ID',
  //   required: true,
  // })
  // async downloadFile(
  //   @Param('filename') filename: string,
  //   @CurrentTenant() tenantId: number,
  //   @Res({ passthrough: true }) res: Response,
  // ) {
  //   try {
  //     const fileDetails = await this.filesService.getFileDetails(
  //       filename,
  //       tenantId,
  //     );
  //     const filePath = this.filesService.getFilePath(filename, tenantId);
  //     const file = createReadStream(filePath);

  //     res.set({
  //       'Content-Type': fileDetails.mimeType as string,
  //       'Content-Disposition': `attachment; filename="${fileDetails.originalName}"`,
  //     });

  //     file.pipe(res);
  //   } catch (error) {
  //     throw new HttpException(
  //       {
  //         statusCode: HttpStatus.NOT_FOUND,
  //         error: 'Not Found',
  //         message: 'File not found',
  //         details: { error: error instanceof Error ? error.message : 'Unknown error' },
  //       },
  //       HttpStatus.NOT_FOUND,
  //     );
  //   }
  // }
}
