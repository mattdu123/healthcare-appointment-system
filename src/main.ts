import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './modules/common/filters/all-exceptions.filter';
import { HttpExceptionFilter } from './modules/common/filters/http-exception.filter';
import * as cookieParser from 'cookie-parser';
import { ConfigService } from '@nestjs/config';
import { IoAdapter } from '@nestjs/platform-socket.io';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { rawBody: true });
  const configService = app.get(ConfigService);

  app.use(cookieParser());

  app.useWebSocketAdapter(new IoAdapter(app));
  app.enableCors({
    origin: configService.get<Array<string>>('server.corsOrigin'),
    methods: 'GET, POST, PUT, DELETE, OPTIONS',
    allowedHeaders: 'Content-Type, Authorization, x-tenant-id',
    credentials: true, // If using cookies, JWTs, or authentication
  });

  const options = new DocumentBuilder()
    .setTitle('BCM API Documentation')
    .setDescription('BCM API Documentation')
    .setVersion('1.0')
    .addServer('http://localhost:4000/', 'Local environment')
    // .addServer(
    //   'http://bcm-staging-alb-207905804.us-east-1.elb.amazonaws.com:8080/',
    //   'Staging'
    // )
    // .addServer('https://api.domain.com/', 'Production')
    .addTag('BCM API')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        in: 'header',
      },
      'access-token'
    )
    .addCookieAuth('refresh_token', {
      type: 'apiKey',
      in: 'cookie',
      name: 'refresh_token',
    })
    .build();
  const document = SwaggerModule.createDocument(app, options);
  SwaggerModule.setup('api-docs', app, document);

  app.useGlobalFilters(new AllExceptionsFilter(), new HttpExceptionFilter());

  await app.listen(process.env.PORT ?? 3000);
}

bootstrap().catch((err: Error) => {
  console.error('Failed to start server:', err);
});
