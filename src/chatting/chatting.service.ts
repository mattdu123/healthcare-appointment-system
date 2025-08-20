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

    // Get all participant userIds from the DTO, including the creator
    const allParticipantUserIds = [
      createdBy,
      ...createChattingDto.participants.map((p) => p.userId),
    ];

    // Find all conversations that match the basic criteria
    const conversations = await this.prisma.conversation.findMany({
      where: {
        type: createChattingDto.type,
        projectId: createChattingDto.projectId,
        participants: {
          some: {
            userId: createdBy, // Must include the creator
          },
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

    // Find the conversation that has exactly the same participants (including creator)
    const conversation = conversations.find((conv) => {
      const convParticipantIds = conv.participants.map((p) => p.userId);

      // Check if both arrays have the same length and same participants
      if (convParticipantIds.length !== allParticipantUserIds.length) {
        return false;
      }

      // Check if all participants (including creator) exist in conversation
      return allParticipantUserIds.every((userId) =>
        convParticipantIds.includes(userId)
      );
    });

    const isNewRoom = !conversation;

    if (isNewRoom) {
      return this.create(createChattingDto, createdBy);
    }

    return {
      room: {
        id: conversation.id,
        name: conversation.name || '',
        description: conversation.description || '',
        projectId: conversation.projectId || '',
        createdBy: conversation.createdBy || '',
        participants: conversation.participants.map((p) => ({
          userId: p.userId,
          joinedAt: p.joinedAt,
          firstName: p.user.firstName,
          lastName: p.user.lastName,
          role: p.user.role,
          country: p.user.country,
          pictureUrl: undefined, // User model doesn't have pictureUrl
          avatar: undefined, // User model doesn't have avatar
          isOnline: undefined, // User model doesn't have isOnline
          leftAt: p.leftAt || undefined,
          isActive: p.isActive,
          isMuted: p.isMuted,
          isPinned: p.isPinned,
          unreadCount: p.unreadCount,
        })),
      },
      isNewRoom: isNewRoom,
    };
  }

  async create(
    createChattingDto: CreateChattingDto,
    createdBy: string
  ): Promise<CreateChattingResponseDto> {
    console.log('ChattingService: Creating room with data:', createChattingDto);
    console.log('ChattingService: Created by user:', createdBy);

    // Ensure the createdBy user is included as a participant
    const allParticipants = [
      // Add the createdBy user as the first participant
      {
        userId: createdBy,
        joinedAt: new Date(),
        isActive: true,
        leftAt: undefined,
      },
      // Add all other participants from the DTO
      ...(createChattingDto.participants || []).map((participant) => ({
        userId: participant.userId,
        joinedAt: participant.joinedAt,
        leftAt: participant.leftAt || undefined,
        isActive: participant.isActive,
      })),
    ];

    // Remove duplicates (in case createdBy user is already in participants)
    const uniqueParticipants = allParticipants.filter(
      (participant, index, self) =>
        index === self.findIndex((p) => p.userId === participant.userId)
    );

    console.log(
      'ChattingService: All participants (including creator):',
      uniqueParticipants
    );

    const conversation = await this.prisma.conversation.create({
      data: {
        type: createChattingDto.type,
        name: createChattingDto.name,
        description: createChattingDto.description,
        projectId: createChattingDto.projectId,
        createdBy: createdBy,
        isActive: createChattingDto.isActive,
        participants: {
          create: uniqueParticipants.map((participant) => {
            console.log('ChattingService: Creating participant:', participant);
            return {
              userId: participant.userId,
              joinedAt: participant.joinedAt,
              leftAt: participant.leftAt,
              isActive: participant.isActive,
            };
          }),
        },
        chatMessages: {
          create: createChattingDto.chatMessages?.map((message) => {
            return message;
          }),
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

    console.log('ChattingService: Room created successfully:', conversation);
    console.log(
      'ChattingService: Participants in created room:',
      conversation.participants
    );

    return {
      room: {
        id: conversation.id,
        name: conversation.name || '',
        description: conversation.description || '',
        projectId: conversation.projectId || '',
        createdBy: conversation.createdBy,
        participants: conversation.participants.map((p) => ({
          userId: p.userId,
          joinedAt: p.joinedAt,
          firstName: p.user.firstName,
          lastName: p.user.lastName,
          role: p.user.role,
          country: p.user.country,
          pictureUrl: undefined, // User model doesn't have pictureUrl
          avatar: undefined, // User model doesn't have avatar
          isOnline: undefined, // User model doesn't have isOnline
          leftAt: p.leftAt || undefined,
          isActive: p.isActive,
          isMuted: p.isMuted,
          isPinned: p.isPinned,
          unreadCount: p.unreadCount,
        })),
      },
      isNewRoom: true,
    };
  }

  async findAll(userId: string): Promise<ChatRoomResponseDto[]> {
    console.log('ChattingService: Finding all rooms for user:', userId);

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

    console.log(
      'ChattingService: Found conversations:',
      conversations.map((c) => ({
        id: c.id,
        name: c.name,
        participants: c.participants.map((p) => p.userId),
      }))
    );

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
              roomId: conversation.id,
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
        participants: {
          include: {
            user: true,
          },
        },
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
        createdBy: conversation.createdBy,
        participants: conversation.participants.map((p) => ({
          userId: p.userId,
          joinedAt: p.joinedAt,
          firstName: p.user.firstName,
          lastName: p.user.lastName,
          role: p.user.role,
          country: p.user.country,
          pictureUrl: undefined, // User model doesn't have pictureUrl
          avatar: undefined, // User model doesn't have avatar
          isOnline: undefined, // User model doesn't have isOnline
          leftAt: p.leftAt || undefined,
          isActive: p.isActive,
          isMuted: p.isMuted,
          isPinned: p.isPinned,
          unreadCount: p.unreadCount,
        })),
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
      include: {
        participants: true,
      },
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

    // Create delivery records for all participants
    await Promise.all(
      conversation.participants.map((participant) =>
        this.prisma.messageDelivery.create({
          data: {
            messageId: chatMessage.id,
            userId: participant.userId,
            status: participant.userId === createdBy ? 'READ' : 'SENT',
            deliveredAt: participant.userId === createdBy ? new Date() : null,
            readAt: participant.userId === createdBy ? new Date() : null,
          },
        })
      )
    );

    // Update conversation's last message fields
    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: {
        lastMessageAt: new Date(),
        lastMessage: messageData.content,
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
      include: {
        participants: {
          include: {
            user: true,
          },
        },
      },
    });
    return {
      room: {
        id: conversation.id,
        name: conversation.name || '',
        description: conversation.description || '',
        projectId: conversation.projectId || '',
        createdBy: conversation.createdBy,
        participants: conversation.participants.map((p) => ({
          userId: p.userId,
          joinedAt: p.joinedAt,
          firstName: p.user.firstName,
          lastName: p.user.lastName,
          role: p.user.role,
          country: p.user.country,
          pictureUrl: undefined, // User model doesn't have pictureUrl
          avatar: undefined, // User model doesn't have avatar
          isOnline: undefined, // User model doesn't have isOnline
          leftAt: p.leftAt || undefined,
          isActive: p.isActive,
          isMuted: p.isMuted,
          isPinned: p.isPinned,
          unreadCount: p.unreadCount,
        })),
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
      status: message.deliveryRecords[0]?.status || 'SENT',
    }));
  }
}
