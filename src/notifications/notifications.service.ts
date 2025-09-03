import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  NotificationStatus,
  NotificationType,
  Notification as PrismaNotificationModel,
} from '@prisma/client';
import {
  NotificationPayloadDto,
  MappedNotification,
} from './notifications.dto';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  // Helper to map Prisma Notification model to Frontend Notification type
  private mapPrismaToFrontend(
    dbNotif: PrismaNotificationModel
  ): MappedNotification {
    // Map Prisma NotificationType to frontend type (e.g., 'PROPOSAL_ACCEPTED' to 'info' or 'warning')
    const frontendType: 'info' | 'warning' | 'error' = (() => {
      switch (dbNotif.type) {
        case NotificationType.PAYMENT_ISSUE:
        case NotificationType.ACCOUNT_ALERT:
        case NotificationType.PROPOSAL_REJECTED:
          return 'error';
        case NotificationType.SYSTEM_UPDATE:
        case NotificationType.PROJECT_UPDATED:
        case NotificationType.PROPOSAL_WITHDRAWN:
        case NotificationType.WORKER_MESSAGE:
          return 'warning';
        default:
          return 'info';
      }
    })();

    return {
      id: dbNotif.id.toString(), // Convert Int ID to string for frontend
      title: dbNotif.title,
      message: dbNotif.message,
      type: frontendType,
      status: dbNotif.status,
      link: dbNotif.projectId // Example: link to project if available
        ? `/projects/${dbNotif.projectId}`
        : dbNotif.appliedProposalsId
          ? `/proposals/${dbNotif.appliedProposalsId}`
          : null,
      created_at: dbNotif.createdAt.toISOString(),
    };
  }

  // Method to fetch initial notifications from the database
  async getNotificationsForUser(
    userId: string,
    statusFilter: NotificationStatus | 'ALL' = 'UNREAD', // New status filter
    limit: number = 10
  ): Promise<MappedNotification[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const whereClause: any = {
      OR: [{ userId: userId }, { requesterId: userId }, { workerId: userId }],
      isActive: true, // Assuming isActive means not deleted
    };

    if (statusFilter !== 'ALL') {
      whereClause.status = statusFilter;
    }

    const dbNotifications = await this.prisma.notification.findMany({
      where: whereClause,
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
    });

    return dbNotifications.map(this.mapPrismaToFrontend);
  }

  // Method to save a new notification to the database (called by the gateway before sending)
  async createNotification(
    targetUserId: string,
    payload: NotificationPayloadDto
  ): Promise<MappedNotification> {
    // Updated return type
    const newNotification = await this.prisma.notification.create({
      data: {
        userId: targetUserId, // Defaulting to userId for simplicity
        type: payload.type,
        title: payload.title,
        message: payload.message,
        status: NotificationStatus.UNREAD, // Always UNREAD for new notifications
        isActive: true,
      },
    });

    return this.mapPrismaToFrontend(newNotification);
  }

  // Method to mark a notification as read or archived
  async updateNotificationStatus(
    notificationId: string, // Prisma uses Int for ID
    userId: string,
    newStatus: NotificationStatus
  ): Promise<void> {
    await this.prisma.notification.updateMany({
      where: {
        id: parseInt(notificationId, 10), // Convert frontend string ID back to Int for Prisma
        OR: [{ userId: userId }, { requesterId: userId }, { workerId: userId }],
      },
      data: {
        status: newStatus,
      },
    });
  }
}
