import { Module } from '@nestjs/common';
import { NotificationsGateway } from './notifications.gateway';
import { NotificationsService } from './notifications.service';
import { PrismaModule } from '../prisma/prisma.module';
import { NotificationsController } from './notifications.controller';
import { AuthModule } from '../modules/auth/auth.module'; // Import the AuthModule

@Module({
  imports: [
    // Import PrismaModule to make PrismaService available to the NotificationsService
    PrismaModule,
    // Import AuthModule to make JwtService available to the NotificationsGateway
    AuthModule,
  ],
  providers: [NotificationsGateway, NotificationsService],
  controllers: [NotificationsController],
  exports: [NotificationsGateway, NotificationsService],
})
export class NotificationsModule {}
