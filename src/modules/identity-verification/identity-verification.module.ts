import { Module } from '@nestjs/common';
import { IdentityVerificationController } from './identity-verification.controller';
import { PersonaModule } from '../persona/persona.module';
import { PersonaService } from '../persona/persona.service';
import { HttpModule } from '@nestjs/axios';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [HttpModule, PrismaModule, PersonaModule],
  controllers: [IdentityVerificationController],
  providers: [PersonaService],
})
export class IdentityVerificationModule {}
