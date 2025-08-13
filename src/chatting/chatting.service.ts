import { Injectable, NotFoundException } from '@nestjs/common';
import {
  CreateChattingDto,
  CreateChattingResponseDto,
} from './dto/create-chatting.dto';
import { UpdateChattingDto } from './dto/update-chatting.dto';
import { ChatRoomResponseDto } from './dto/chat-room-response.dto';
import { PrismaService } from '../prisma/prisma.service';
import { SendMessageDto, SendMessageResponseDto } from './dto/send-message.dto';
import { Role } from '@prisma/client';
import { ChatMessageResponseDto } from './dto/chat-message-response.dto';

@Injectable()
export class ChattingService {
  constructor(private readonly prisma: PrismaService) {}

  async createOrFindRoom(
    createChattingDto: CreateChattingDto,
    createdBy: string
  ): Promise<CreateChattingResponseDto> {
    // Check if participants array exists and has at least one participant
    if (
      !createChattingDto.participants ||
      createChattingDto.participants.length === 0
    ) {
      throw new Error('At least one participant is required');
    }

    // Get all participant userIds from the DTO
    const participantUserIds = createChattingDto.participants.map(
      (p) => p.userId
    );

    // Find all conversations that match the basic criteria
    const conversations = await this.prisma.conversation.findMany({
      where: {
        type: createChattingDto.type,
        projectId: createChattingDto.projectId,
        createdBy: createdBy,
      },
      include: {
        participants: true,
      },
    });

    // Find the conversation that has exactly the same participants
    const conversation = conversations.find((conv) => {
      const convParticipantIds = conv.participants.map((p) => p.userId);

      // Check if both arrays have the same length and same participants
      if (convParticipantIds.length !== participantUserIds.length) {
        return false;
      }

      // Check if all participants from DTO exist in conversation
      return participantUserIds.every((userId) =>
        convParticipantIds.includes(userId)
      );
    });

    console.log('createChattingDto: ', createChattingDto);
    console.log(
      'createChattingDto.participants: ',
      createChattingDto.participants
    );
    console.log('participantUserIds: ', participantUserIds);
    console.log('createdBy: ', createdBy);
    console.log('found conversations: ', conversations.length);
    console.log('matching conversation: ', conversation);
    const isNewRoom = conversation ? false : true;

    if (!conversation) {
      return this.create(createChattingDto, createdBy);
    }

    return {
      room: {
        id: conversation.id,
        name: conversation.name || '',
        description: conversation.description || '',
        projectId: conversation.projectId || '',
      },
      isNewRoom: isNewRoom,
    };
  }

  async create(
    createChattingDto: CreateChattingDto,
    createdBy: string
  ): Promise<CreateChattingResponseDto> {
    const conversation = await this.prisma.conversation.create({
      data: {
        type: createChattingDto.type,
        name: createChattingDto.name,
        description: createChattingDto.description,
        projectId: createChattingDto.projectId,
        createdBy: createdBy,
        isActive: createChattingDto.isActive,
        participants: {
          create: createChattingDto.participants?.map((participant) => {
            return participant;
          }),
        },
        chatMessages: {
          create: createChattingDto.chatMessages?.map((message) => {
            return message;
          }),
        },
      },
    });

    return {
      room: {
        id: conversation.id,
        name: conversation.name || '',
        description: conversation.description || '',
        projectId: conversation.projectId || '',
      },
      isNewRoom: true,
    };
  }

  async findAll(userId: string): Promise<ChatRoomResponseDto[]> {
    const conversations = await this.prisma.conversation.findMany({
      where: {
        participants: {
          some: { userId },
        },
      },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                role: true,
                country: true,
              },
            },
          },
        },
        chatMessages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: {
            sender: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });

    return conversations.map((conversation) => {
      const lastMessage = conversation.chatMessages[0];
      const currentUserParticipant = conversation.participants.find(
        (p) => p.userId === userId
      );

      return {
        id: conversation.id,
        name: conversation.name || '',
        participants: conversation.participants.map((p) => ({
          id: p.user.id,
          firstName: p.user.firstName,
          lastName: p.user.lastName,
          email: p.user.email,
          role: p.user.role,
          country: p.user.country,
          // avatar field removed as it doesn't exist in schema
        })),
        lastMessage: lastMessage
          ? {
              id: lastMessage.id,
              content: lastMessage.content || '',
              senderId: lastMessage.senderId,
              timestamp: lastMessage.createdAt.toISOString(),
              type: lastMessage.type,
              status: 'SENT', // You might want to get this from messageDeliveries
            }
          : undefined,
        unreadCount: currentUserParticipant?.unreadCount || 0,
        updatedAt: conversation.updatedAt.toISOString(),
        createdAt: conversation.createdAt.toISOString(),
        type: conversation.type,
      };
    });
  }

  async findOne(conversationId: string): Promise<CreateChattingResponseDto> {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        participants: true,
        chatMessages: true,
      },
    });
    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }
    return {
      room: {
        id: conversation.id,
        name: conversation.name || '',
        description: conversation.description || '',
        projectId: conversation.projectId || '',
      },
      isNewRoom: false,
    };
  }

  async sendMessage(
    conversationId: string,
    messageData: SendMessageDto,
    createdBy: string
  ): Promise<SendMessageResponseDto> {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
    });
    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }
    const chatMessage = await this.prisma.chatMessage.create({
      data: {
        conversationId,
        senderId: createdBy,
        content: messageData.content,
        type: messageData.type,
        createdAt: new Date(),
        replyToId: messageData.replyToId,
      },
    });
    return {
      id: chatMessage.id,
      conversationId: chatMessage.conversationId,
      senderId: chatMessage.senderId,
      content: chatMessage.content || '',
    };
  }

  async update(
    id: string,
    updateChattingDto: UpdateChattingDto
  ): Promise<CreateChattingResponseDto> {
    const conversation = await this.prisma.conversation.update({
      where: { id },
      data: {
        name: updateChattingDto.name,
        description: updateChattingDto.description,
        projectId: updateChattingDto.projectId,
      },
    });
    return {
      room: {
        id: conversation.id,
        name: conversation.name || '',
        description: conversation.description || '',
        projectId: conversation.projectId || '',
      },
      isNewRoom: false,
    };
  }

  async remove(conversationId: string): Promise<void> {
    await this.prisma.conversation.delete({
      where: { id: conversationId },
    });
  }

  async findProjectChatRoom(
    projectId: string,
    participantId: string
  ): Promise<ChatRoomResponseDto | null> {
    const conversation = await this.prisma.conversation.findFirst({
      where: {
        type: 'PROJECT_CHAT',
        projectId,
        participants: {
          some: { userId: participantId, role: Role.REQUESTER },
        },
      },
      include: {
        participants: {
          include: {
            user: true,
          },
        },
      },
    });
    if (!conversation) {
      return null;
    }
    return {
      id: conversation.id,
      name: conversation.name || '',
      participants: conversation.participants.map((p) => ({
        id: p.user.id,
        firstName: p.user.firstName,
        lastName: p.user.lastName,
        email: p.user.email,
        role: p.user.role,
        country: p.user.country,
      })),
      unreadCount: 0,
      updatedAt: conversation.updatedAt.toISOString(),
      createdAt: conversation.createdAt.toISOString(),
      type: conversation.type,
    };
  }

  async getRoomMessages(
    conversationId: string
  ): Promise<ChatMessageResponseDto[]> {
    const messages = await this.prisma.chatMessage.findMany({
      where: { conversationId },
      include: {
        sender: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        deliveryRecords: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });
    return messages.map((message) => ({
      id: message.id,
      roomId: message.conversationId,
      senderId: message.senderId,
      content: message.content || '',
      type: message.type,
      timestamp: message.createdAt.toISOString(),
      status: message.deliveryRecords[0].status,
    }));
  }
}
