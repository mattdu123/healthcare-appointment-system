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
} from './config/configuration';
import { validationSchema } from './config/validation.schema';
import { FilesModule } from './modules/files/files.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { ChattingModule } from './chatting/chatting.module';

import { HttpModule } from '@nestjs/axios';
import { PersonaModule } from './modules/persona/persona.module';
import { IdentityVerificationModule } from './modules/identity-verification/identity-verification.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [filesConfig, authConfig, serverConfig, personaConfig],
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
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
