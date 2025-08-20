import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { PersonaService } from './persona.service';
import { ConfigModule } from '@nestjs/config';
import { PersonaController } from './persona.controller';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [HttpModule, ConfigModule, PrismaModule],
  providers: [PersonaService],
  controllers: [PersonaController],
  exports: [],
})
export class PersonaModule {}
