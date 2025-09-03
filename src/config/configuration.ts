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

export const personaConfig = registerAs('persona', () => ({
  apiKey: process.env.PERSONA_API_KEY,
  apiBaseURL: process.env.PERSONA_API_BASE_URL,
  inquiryTemplateId: process.env.PERSONA_INQUIRY_TEMPLATE_ID,
  environmentId: process.env.PERSONA_ENVIRONMENT_ID,
  organizationId: process.env.PERSONA_ORGANIZATION_ID,
  webHookSecret: process.env.PERSONA_WEBHOOK_SECRET,
}));

export const nodeMailerConfig = registerAs('mailer', () => ({
  fromEmail: process.env.SMTP_FROM_EMAIL,
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: process.env.SMTP_SECURE,
  user: process.env.SMTP_USER,
  password: process.env.SMTP_PASSWORD,
}));
