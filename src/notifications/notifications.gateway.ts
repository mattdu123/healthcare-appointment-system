import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
} from '@nestjs/websockets';
import { UsePipes, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Socket, Server } from 'socket.io';
import { NotificationPayloadDto } from './notifications.dto'; // Backend DTO
import { NotificationsService } from './notifications.service'; // Inject the service

// Define a custom interface for authenticated Socket.io clients
interface AuthenticatedSocket extends Socket {
  user: {
    id: string;
    email: string;
    role?: string;
  };
}

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
  namespace: '/notifications',
})
export class NotificationsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly connectedClients = new Map<
    string,
    Set<AuthenticatedSocket>
  >();

  constructor(
    private readonly jwtService: JwtService,
    private readonly notificationsService: NotificationsService
  ) {}

  async handleConnection(@ConnectedSocket() client: AuthenticatedSocket) {
    try {
      const token =
        (client.handshake.auth?.token as string) ||
        client.handshake.headers?.authorization?.split(' ')[1];

      if (!token) {
        console.log(
          'Notifications: Client connected without token, disconnecting'
        );
        client.emit('error', 'Authentication failed: No token provided');
        client.disconnect(true);
        return;
      }

      const payload = await this.jwtService.verifyAsync(token);
      const userId = payload.userId || payload.sub; // Use 'userId' or 'sub' based on your JWT structure

      client.user = {
        id: userId,
        email: payload.email,
        role: payload.role,
      };

      if (!this.connectedClients.has(userId)) {
        this.connectedClients.set(userId, new Set());
      }
      this.connectedClients.get(userId)!.add(client);

      await client.join(`user_${userId}`);

      console.log(
        `[Gateway] Client ${client.id} connected for user ${userId}. Total user connections: ${this.connectedClients.get(userId)!.size}`
      );
      client.emit('connected', {
        userId: client.user.id,
        message: 'Successfully connected to notifications.',
      });
      console.log(
        `[Gateway] User ${userId} successfully joined room 'user_${userId}'.`
      );
    } catch (e) {
      console.error('[Gateway] WebSocket authentication error:', e.message);
      client.emit('error', `Authentication failed: ${e.message}`);
      client.disconnect(true);
    }
  }

  handleDisconnect(@ConnectedSocket() client: AuthenticatedSocket) {
    if (client.user?.id) {
      const userId = client.user.id;
      const clients = this.connectedClients.get(userId);
      if (clients) {
        clients.delete(client);
        if (clients.size === 0) {
          this.connectedClients.delete(userId);
        }
        console.log(
          `[Gateway] Client ${client.id} disconnected from user ${userId}. Remaining connections: ${clients.size}`
        );
      }
    } else {
      console.log(
        `[Gateway] Unauthenticated client ${client.id} disconnected.`
      );
    }
  }

  // This method will be called by your services to send notifications
  @UsePipes(new ValidationPipe())
  async sendNotificationToUser(
    targetUserId: string,
    notificationPayload: NotificationPayloadDto
  ): Promise<boolean> {
    // 1. Save the notification to the database
    const savedNotification =
      await this.notificationsService.createNotification(
        targetUserId,
        notificationPayload
      );

    // 2. The savedNotification is already in the frontend type, emit it directly
    console.log(`[Gateway] Attempting to emit to room 'user_${targetUserId}'.`);
    const wasEmitted = this.server
      .to(`user_${targetUserId}`)
      .emit('new-notification', savedNotification);

    console.log(
      `[Gateway] Sent new-notification to room 'user_${targetUserId}'. Success: ${!!wasEmitted}.`
    );
    console.log('Emitted payload:', savedNotification);

    return true;
  }
}
