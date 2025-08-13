import * as Joi from 'joi';

export const validationSchema = Joi.object({
  // Server
  PORT: Joi.number().default(3000),
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test', 'staging')
    .default('development'),

  // Files
  UPLOAD_PATH: Joi.string().default('/usr/src/app/uploads'),
  MAX_SINGLE_FILE_SIZE: Joi.number().default(104857600), // 100MB
  MAX_MULTI_FILE_SIZE: Joi.number().default(5242880), // 5MB
  MAX_FILES: Joi.number().default(50),
  ALLOWED_MIME_TYPES: Joi.string().default(
    '^image/,^application/,^text/,^audio/,^video/'
  ),

  // Auth
  JWT_SECRET: Joi.string().required(),
  JWT_EXPIRES_IN: Joi.string().default('15m'),
  JWT_REFRESH_SECRET: Joi.string().required(),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default('1d'),

  // Server
  CORS_ORIGIN: Joi.string().default('http://localhost:3000'),
});
