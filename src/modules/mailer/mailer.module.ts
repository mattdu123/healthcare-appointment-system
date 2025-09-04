// mailer.module.ts
import { Global, Module } from '@nestjs/common';
import { MailerService } from './mailer.service';
import { MailerModule as NestMailerModule } from '@nestjs-modules/mailer';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MailerController } from './mailer.controller';

@Global()
@Module({
  imports: [
    // Correct way to configure the NestJS Mailer module
    NestMailerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        transport: {
          host: configService.get<string>('mailer.host'),
          port: configService.get<number>('mailer.port'),
          secure: configService.get<boolean>('mailer.secure'),
          auth: {
            user: configService.get<string>('mailer.user'),
            pass: configService.get<string>('mailer.password'),
          },
        },
        requireTLS: true,
        tls: {
          ciphers: 'SSLv3',
          rejectUnauthorized: false,
        },
        defaults: {
          from: configService.get<string>('mailer.fromEmail'),
        },
      }),
      inject: [ConfigService],
    }),
    ConfigModule,
  ],
  providers: [MailerService],
  controllers: [MailerController],
  exports: [MailerService],
})
export class MailerModule {}
