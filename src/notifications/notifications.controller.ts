import {
  Controller,
  Get,
  Post,
  Body,
  InternalServerErrorException,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { NotificationsGateway } from './notifications.gateway';
import { NotificationsService } from './notifications.service';
import { SendTestNotificationBodyDto } from './notifications.dto';
import { UsePipes, ValidationPipe } from '@nestjs/common';
import { JwtAuthGuard } from '../modules/auth/guards/jwt-auth.guard'; // Your JWT guard
import { Request } from 'express'; // For accessing user from request
import { NotificationStatus, Role } from '@prisma/client';
import { Public } from '../modules/auth/decorators/public.decorator';

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: Role;
    firstName: string;
    lastName: string;
    country: string;
  };
}

@UsePipes(new ValidationPipe({ transform: true }))
@Controller('notifications')
export class NotificationsController {
  constructor(
    private readonly notificationsGateway: NotificationsGateway,
    private readonly notificationsService: NotificationsService
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getNotifications(
    @Req() req: AuthenticatedRequest,
    @Query('status') statusFilter: NotificationStatus | 'ALL' = 'UNREAD',
    @Query('limit') limit: string = '10'
  ) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const userId = (req.user as any)?.id;
    if (!userId) {
      throw new InternalServerErrorException(
        'User ID not found in request context.'
      );
    }

    const limitNum = parseInt(limit, 10);
    if (isNaN(limitNum)) {
      throw new InternalServerErrorException('Invalid limit parameter.');
    }

    return this.notificationsService.getNotificationsForUser(
      userId,
      statusFilter,
      limitNum
    );
  }

  @Public()
  @Post('test-send')
  async sendTestNotification(@Body() body: SendTestNotificationBodyDto) {
    const { targetUserId, payload: notificationData } = body;
    // const notificationSent =
    //   await this.notificationsGateway.sendNotificationToUser(
    //     targetUserId,
    //     notificationData
    //   );

    const notificationSent = await this.notificationsService.createNotification(
      targetUserId,
      notificationData
    );
    if (!notificationSent) {
      throw new InternalServerErrorException(
        'Failed to send notification. User might not be connected.'
      );
    }
    return {
      message: 'Test notification sent successfully to connected user.',
    };
  }

  // New endpoint to dismiss/mark notifications
  @UseGuards(JwtAuthGuard)
  @Post(':id/dismiss') // Use :id to get the notification ID
  async dismissNotification(
    @Req() req: AuthenticatedRequest,
    @Body('status') newStatus: NotificationStatus = NotificationStatus.READ,
    @Body('notificationId') notificationId: string
  ) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const userId = (req.user as any)?.id;
    if (!userId) {
      throw new InternalServerErrorException(
        'User ID not found in request context.'
      );
    }
    if (!notificationId) {
      throw new InternalServerErrorException('Notification ID is required.');
    }

    // You can add validation for newStatus here if needed
    if (!Object.values(NotificationStatus).includes(newStatus)) {
      throw new InternalServerErrorException(
        'Invalid notification status provided.'
      );
    }

    await this.notificationsService.updateNotificationStatus(
      notificationId,
      userId,
      newStatus
    );
    return {
      message: `Notification ${notificationId} marked as ${newStatus}.`,
    };
  }
}
