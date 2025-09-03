import { IsString, IsEnum, IsOptional, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';
import { NotificationType, NotificationStatus } from '@prisma/client';

// Backend DTO for creating new notifications.
export class NotificationPayloadDto {
  @IsEnum(NotificationType)
  @IsNotEmpty()
  type: NotificationType;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  message: string;

  @IsOptional()
  @IsString()
  link?: string;
}

// DTO for the test-send endpoint in the controller
export class SendTestNotificationBodyDto {
  @IsString()
  @IsNotEmpty()
  targetUserId: string;

  @IsNotEmpty()
  @Type(() => NotificationPayloadDto)
  payload: NotificationPayloadDto;
}

// This interface defines the shape of the notification object
// that will be sent from the backend to the frontend.
// It is used by the NotificationsService to ensure type safety.
export interface MappedNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error';
  status: NotificationStatus; // Now directly using the type from Prisma
  link: string | null;
  created_at: string;
}
