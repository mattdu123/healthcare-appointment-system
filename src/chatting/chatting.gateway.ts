import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketServer,
} from '@nestjs/websockets';
import { ChattingService } from './chatting.service';
import { UpdateChattingDto } from './dto/update-chatting.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { UseGuards } from '@nestjs/common';
import { WsJwtGuard } from '../modules/auth/guards/ws-jwt.guard';
import { Role } from '@prisma/client';
import { Roles } from 'src/modules/auth/decorators/roles.decorator';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../modules/users/users.service';
import { PrismaService } from '../prisma/prisma.service';

interface AuthenticatedSocket {
  id: string;
  handshake: {
    headers: {
      authorization?: string;
    };
    auth?: {
      token?: string;
    };
  };
  user: {
    id: string;
    email: string;
    role: Role;
  };
  join: (room: string) => Promise<void>;
  leave: (room: string) => Promise<void>;
  to: (room: string) => {
    emit: (event: string, data: unknown) => void;
  };
  emit: (event: string, data?: unknown) => void;
  disconnect: () => void;
}

interface WebSocketServerInterface {
  to: (room: string) => {
    emit: (event: string, data: unknown) => void;
  };
}

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
})
export class ChattingGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server: WebSocketServerInterface;

  constructor(
    private readonly chattingService: ChattingService,
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
    private readonly prisma: PrismaService
  ) {}

  async handleConnection(client: AuthenticatedSocket) {
    try {
      // Extract token from handshake auth or headers
      const token = this.extractTokenFromClient(client);

      if (!token) {
        console.log('Backend: Client connected without token, disconnecting');
        client.disconnect();
        return;
      }

      // Verify and decode the JWT token
      const payload = await this.jwtService.verifyAsync(token);

      const user = await this.usersService.findById(payload.sub);

      if (!user) {
        console.log('Backend: User not found for token, disconnecting');
        client.disconnect();
        return;
      }

      // Attach user to socket
      client.user = {
        id: user.id,
        email: user.email,
        role: user.role,
      };

      console.log(
        `Backend: Client ${client.id} connected as user ${user.email} (${user.id})`
      );

      // Join user to their personal room for direct messages
      await client.join(`user_${user.id}`);
      console.log(`Backend: User joined personal room: user_${user.id}`);
    } catch (error) {
      console.error('Backend: WebSocket authentication error:', error);
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    console.log(`Client ${client.id} disconnected`);
  }

  private extractTokenFromClient(client: AuthenticatedSocket): string | null {
    // Try to extract token from different places
    const authHeader = client.handshake.headers.authorization;
    const authToken = client.handshake.auth?.token;

    if (authHeader?.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }

    if (authToken) {
      return authToken;
    }

    return null;
  }

  @SubscribeMessage('join-room')
  @UseGuards(WsJwtGuard)
  async joinRoom(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string; userId: string }
  ) {
    await client.join(data.roomId);

    // Notify others in the room
    client.to(data.roomId).emit('user-joined-room', {
      userId: client.user.id,
      roomId: data.roomId,
      user: client.user,
    });

    return { success: true, roomId: data.roomId };
  }

  @SubscribeMessage('join-user-rooms')
  @UseGuards(WsJwtGuard)
  @Roles(Role.REQUESTER, Role.ADMIN, Role.WORKER)
  async joinUserRooms(@ConnectedSocket() client: AuthenticatedSocket) {
    try {
      const rooms = await this.chattingService.findAll(client.user.id);

      // Join user to all their rooms
      for (const room of rooms) {
        await client.join(room.id);
      }

      // Emit the rooms list back to the client
      client.emit('rooms-list', rooms);

      return { success: true, roomCount: rooms.length };
    } catch (error) {
      console.error(
        `Backend: Error in join-user-rooms for user ${client.user.id}:`,
        error
      );
      client.emit('error', {
        message: 'Failed to join user rooms',
        error: (error as Error).message,
      });
      return { success: false, error: (error as Error).message };
    }
  }

  @SubscribeMessage('leave-room')
  @UseGuards(WsJwtGuard)
  async leaveRoom(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string; userId: string }
  ) {
    await client.leave(data.roomId);

    // Notify others in the room
    client.to(data.roomId).emit('user-left-room', {
      userId: client.user.id,
      roomId: data.roomId,
    });

    return { success: true, roomId: data.roomId };
  }

  @SubscribeMessage('send-message')
  @UseGuards(WsJwtGuard)
  @Roles(Role.REQUESTER, Role.ADMIN, Role.WORKER)
  async sendMessage(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() messageData: SendMessageDto
  ) {
    try {
      // Use the correct service method to send a message to an existing conversation
      const sentMessage = await this.chattingService.sendMessage(
        messageData.roomId,
        messageData,
        client.user.id
      );

      // Transform the service response to match the frontend Message interface
      const messageForFrontend = {
        id: sentMessage.id,
        roomId: sentMessage.conversationId,
        senderId: sentMessage.senderId,
        content: sentMessage.content,
        type: messageData.type,
        timestamp: new Date().toISOString(),
        status: 'SENT' as const,
        replyTo: messageData.replyToId,
      };

      console.log(
        'Backend: Emitting new-message to room:',
        messageData.roomId,
        messageForFrontend
      );

      // Emit to all clients in the room
      this.server
        .to(messageData.roomId)
        .emit('new-message', messageForFrontend);

      // Also emit room-updated event to update the sidebar with latest message
      // Get the updated room data to emit
      const updatedRoom = await this.chattingService.findOne(
        messageData.roomId
      );
      if (updatedRoom) {
        this.server
          .to(messageData.roomId)
          .emit('room-updated', updatedRoom.room);
      }

      return { success: true, message: messageForFrontend };
    } catch (error) {
      console.error('Backend: Error sending message:', error);
      client.emit('error', {
        message: 'Failed to send message',
        error: (error as Error).message,
      });
      return { success: false, error: (error as Error).message };
    }
  }

  @SubscribeMessage('get-room-messages')
  @UseGuards(WsJwtGuard)
  @Roles(Role.REQUESTER, Role.ADMIN, Role.WORKER)
  async getRoomMessages(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string; page?: number; limit?: number }
  ) {
    try {
      const messages = await this.chattingService.getRoomMessages(data.roomId);

      // Emit back to the requesting client
      client.emit('room-messages', messages);

      return { success: true };
    } catch (error) {
      console.error('Backend: Error getting room messages:', error);
      client.emit('error', {
        message: 'Failed to get messages',
        error: (error as Error).message,
      });
      return { success: false, error: (error as Error).message };
    }
  }

  @SubscribeMessage('get-rooms-list')
  @UseGuards(WsJwtGuard)
  @Roles(Role.REQUESTER, Role.ADMIN, Role.WORKER)
  async getRoomsList(@ConnectedSocket() client: AuthenticatedSocket) {
    try {
      const rooms = await this.chattingService.findAll(client.user.id);

      // Emit back to the requesting client
      client.emit('rooms-list', rooms);

      return { success: true };
    } catch (error) {
      console.error('Backend: Error in getRoomsList:', error);
      client.emit('error', {
        message: 'Failed to get rooms',
        error: (error as Error).message,
      });
      return { success: false, error: (error as Error).message };
    }
  }

  @SubscribeMessage('mark-messages-read')
  @UseGuards(WsJwtGuard)
  @Roles(Role.REQUESTER, Role.ADMIN, Role.WORKER)
  async markMessagesRead(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string; userId: string }
  ) {
    try {
      // Update message read status in database
      // await this.chattingService.markAsRead(data.roomId, client.user.id);

      // Notify other users in the room
      client.to(data.roomId).emit('messages-marked-read', {
        userId: client.user.id,
        roomId: data.roomId,
      });

      return { success: true };
    } catch (error) {
      client.emit('error', {
        message: 'Failed to mark messages as read',
        error: (error as Error).message,
      });
      return { success: false, error: (error as Error).message };
    }
  }

  @SubscribeMessage('typing')
  @UseGuards(WsJwtGuard)
  async userTyping(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string; userId: string }
  ) {
    // Notify others in the room (exclude sender)
    client.to(data.roomId).emit('user-typing', {
      userId: client.user.id,
      roomId: data.roomId,
      timestamp: new Date().toISOString(),
    });

    return { success: true };
  }

  @SubscribeMessage('stop-typing')
  @UseGuards(WsJwtGuard)
  async userStoppedTyping(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string; userId: string }
  ) {
    // Notify others in the room (exclude sender)
    client.to(data.roomId).emit('user-stopped-typing', {
      userId: client.user.id,
      roomId: data.roomId,
    });

    return { success: true };
  }

  @SubscribeMessage('update-message')
  @UseGuards(WsJwtGuard)
  @Roles(Role.REQUESTER, Role.ADMIN, Role.WORKER)
  async updateMessage(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() updateChattingDto: UpdateChattingDto
  ) {
    try {
      const updatedMessage = await this.chattingService.update(
        updateChattingDto.id,
        updateChattingDto
      );

      // Emit to all clients in the room (using unknown for now since return type varies)
      const messageResponse = updatedMessage as unknown as { roomId?: string };
      if (messageResponse.roomId) {
        this.server
          .to(messageResponse.roomId)
          .emit('message-updated', updatedMessage);
      }

      return { success: true, message: updatedMessage };
    } catch (error) {
      client.emit('error', {
        message: 'Failed to update message',
        error: (error as Error).message,
      });
      return { success: false, error: (error as Error).message };
    }
  }

  @SubscribeMessage('delete-message')
  @UseGuards(WsJwtGuard)
  @Roles(Role.REQUESTER, Role.ADMIN, Role.WORKER)
  async deleteMessage(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { messageId: string; roomId: string }
  ) {
    try {
      await this.chattingService.remove(data.messageId);

      // Emit to all clients in the room
      this.server.to(data.roomId).emit('message-deleted', {
        messageId: data.messageId,
        roomId: data.roomId,
      });

      return { success: true };
    } catch (error) {
      client.emit('error', {
        message: 'Failed to delete message',
        error: (error as Error).message,
      });
      return { success: false, error: (error as Error).message };
    }
  }

  @SubscribeMessage('create-room')
  @UseGuards(WsJwtGuard)
  @Roles(Role.REQUESTER, Role.ADMIN, Role.WORKER)
  async createRoom(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody()
    data: {
      participants: string[]; // Simplified to just user IDs
      type: 'DIRECT_MESSAGE' | 'GROUP_CHAT' | 'PROJECT_CHAT';
      name?: string;
      description?: string;
      projectId?: string;
    }
  ) {
    try {
      // Fetch user details for all participants from the database
      const participantUsers = await this.prisma.user.findMany({
        where: {
          id: {
            in: data.participants,
          },
        },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          role: true,
          country: true,
        },
      });

      // Create participant objects with fetched user data
      const participantsWithDetails = participantUsers.map((user) => ({
        userId: user.id,
        joinedAt: new Date(),
        isActive: true,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        country: user.country,
        pictureUrl: undefined,
        avatar: undefined,
        isOnline: undefined,
      }));

      const createRoomData = {
        type: data.type,
        name: data.name,
        description: data.description,
        projectId: data.projectId,
        createdBy: client.user.id,
        participants: participantsWithDetails,
        chatMessages: [], // Empty array for new room
      };

      const newRoom = await this.chattingService.createOrFindRoom(
        createRoomData,
        client.user.id
      );

      // Emit room-created event to all participants
      data.participants.forEach((participantId) => {
        this.server.to(`user_${participantId}`).emit('room-created', newRoom);
      });

      // Also emit to the current client for immediate feedback
      client.emit('room-created', newRoom);

      return { success: true, room: newRoom.room };
    } catch (error) {
      console.error('Error creating room:', error);
      client.emit('error', {
        message: 'Failed to create room',
        error: (error as Error).message,
      });
      return { success: false, error: (error as Error).message };
    }
  }

  @SubscribeMessage('update-room')
  @UseGuards(WsJwtGuard)
  @Roles(Role.REQUESTER, Role.ADMIN, Role.WORKER)
  async updateRoom(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody()
    data: {
      roomId: string;
      updates: {
        name?: string;
        description?: string;
      };
    }
  ) {
    try {
      console.log('Backend: update-room received:', data);

      const updatedRoom = await this.chattingService.update(data.roomId, {
        id: data.roomId,
        name: data.updates.name || '',
        description: data.updates.description || '',
      });

      console.log('Backend: Room updated successfully:', updatedRoom);

      // Emit room-updated event to all participants
      this.server.to(data.roomId).emit('room-updated', updatedRoom.room);

      return { success: true, room: updatedRoom.room };
    } catch (error) {
      console.error('Backend: Error updating room:', error);
      client.emit('error', {
        message: 'Failed to update room',
        error: (error as Error).message,
      });
      return { success: false, error: (error as Error).message };
    }
  }
}
