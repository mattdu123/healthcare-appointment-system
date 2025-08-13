import { registerAs } from '@nestjs/config';

const corsOrigin = process.env.CORS_ORIGIN?.split(',')
  .map((origin) => origin.trim())
  .filter((origin) => origin !== '') || ['http://localhost:3000'];

export const filesConfig = registerAs('files', () => ({
  uploadPath: process.env.UPLOAD_PATH || '/usr/src/app/uploads',
  maxSingleFileSize: parseInt(
    process.env.MAX_SINGLE_FILE_SIZE || '104857600',
    10
  ), // 100MB
  maxMultiFileSize: parseInt(process.env.MAX_MULTI_FILE_SIZE || '5242880', 10), // 5MB
  maxFiles: parseInt(process.env.MAX_FILES || '50', 10),
  allowedMimeTypes: process.env.ALLOWED_MIME_TYPES?.split(',') || [
    '^image/',
    '^application/',
    '^text/',
    '^audio/',
    '^video/',
  ],
}));

export const authConfig = registerAs('auth', () => ({
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '15m',
  refreshSecret: process.env.JWT_REFRESH_SECRET,
  refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '1d',
}));

export const serverConfig = registerAs('server', () => ({
  corsOrigin,
}));
