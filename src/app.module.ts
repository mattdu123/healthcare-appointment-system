import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { PrismaModule } from './prisma/prisma.module';
import {
  filesConfig,
  authConfig,
  serverConfig,
  personaConfig,
  nodeMailerConfig,
} from './config/configuration';
import { validationSchema } from './config/validation.schema';
import { FilesModule } from './modules/files/files.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { ChattingModule } from './chatting/chatting.module';

import { HttpModule } from '@nestjs/axios';
import { PersonaModule } from './modules/persona/persona.module';
import { IdentityVerificationModule } from './modules/identity-verification/identity-verification.module';
import { MailerModule } from './modules/mailer/mailer.module';
import { EmailTemplateModule } from './modules/email-template/email-template.module';
import { NotificationsModule } from './notifications/notifications.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [
        filesConfig,
        authConfig,
        serverConfig,
        personaConfig,
        nodeMailerConfig,
      ],
      validationSchema,
    }),
    HttpModule,
    AuthModule,
    UsersModule,
    PrismaModule,
    FilesModule,
    ProjectsModule,
    ChattingModule,
    PersonaModule,
    IdentityVerificationModule,
    NotificationsModule,
    MailerModule,
    EmailTemplateModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
