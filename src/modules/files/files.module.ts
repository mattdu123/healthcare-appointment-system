import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FilesController } from './files.controller';
import { FilesService } from './files.service';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { PrismaModule } from '../../prisma/prisma.module';
import * as fs from 'fs';

@Module({
  imports: [
    MulterModule.registerAsync({
      useFactory: (configService: ConfigService) => {
        const getDestination = (req, file, callback) => {
          const baseUploadPath =
            configService.get('files.uploadPath') || './uploads';

          try {
            if (!fs.existsSync(baseUploadPath)) {
              fs.mkdirSync(baseUploadPath, { mode: 0o777, recursive: true });
            }

            callback(null, baseUploadPath);
          } catch (error) {
            callback(
              new Error(`Failed to create upload directory: ${error.message}`),
              null
            );
          }
        };

        const getFilename = (req, file, callback) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          callback(null, `${uniqueSuffix}${extname(file.originalname)}`);
        };

        return {
          fileFilter: (req, file, callback) => {
            if (req.route.path === '/files/upload-one') {
              req.multerConfig = {
                limits: {
                  fileSize: configService.get('files.maxSingleFileSize'),
                },
              };
            } else {
              req.multerConfig = {
                limits: {
                  fileSize: configService.get('files.maxMultiFileSize'),
                  files: configService.get('files.maxFiles'),
                },
              };
            }
            callback(null, true);
          },
          storage: diskStorage({
            destination: getDestination,
            filename: getFilename,
          }),
        };
      },
      inject: [ConfigService],
    }),
    PrismaModule,
  ],
  controllers: [FilesController],
  providers: [FilesService, ConfigService],
})
export class FilesModule {}
