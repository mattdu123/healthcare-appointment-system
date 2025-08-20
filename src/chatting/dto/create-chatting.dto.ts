import { ApiProperty } from '@nestjs/swagger';
import {
  ConversationType,
  MessageStatus,
  MessageType,
  Role,
} from '@prisma/client';
import { IsOptional } from 'class-validator';

export class MessageDeliveryDto {
  @ApiProperty({
    description: 'The ID of the message',
    example: '123',
  })
  messageId: string;

  @ApiProperty({
    description: 'The ID of the user',
    example: '123',
  })
  userId: string;

  @ApiProperty({
    description: 'The status of the message',
    example: 'SENT',
  })
  status: MessageStatus;

  @ApiProperty({
    description: 'The delivered at date',
    example: '2021-01-01',
  })
  deliveredAt: Date;

  @ApiProperty({
    description: 'The read at date',
    example: '2021-01-01',
  })
  readAt: Date;
}
export class ConversationParticipantDto {
  @ApiProperty({
    description: 'The ID of the user',
    example: '123',
  })
  userId: string;

  @ApiProperty({
    description: 'The joined at date',
    example: '2021-01-01',
  })
  joinedAt: Date;

  @ApiProperty({
    description: 'The first name of the user',
    example: 'John',
  })
  firstName: string;

  @ApiProperty({
    description: 'The last name of the user',
    example: 'Doe',
  })
  lastName: string;

  @ApiProperty({
    description: 'The role of the user',
    example: 'ADMIN',
  })
  role: Role;

  @ApiProperty({
    description: 'The country of the user',
    example: 'United States',
  })
  country: string;

  @ApiProperty({
    description: 'The picture url of the user',
    example: 'https://example.com/picture.jpg',
  })
  @IsOptional()
  pictureUrl?: string;

  @ApiProperty({
    description: 'The avatar of the user',
    example: 'https://example.com/avatar.jpg',
  })
  @IsOptional()
  avatar?: string;

  @ApiProperty({
    description: 'The is online of the user',
    example: true,
  })
  @IsOptional()
  isOnline?: boolean;

  @ApiProperty({
    description: 'The left at date',
    example: '2021-01-01',
  })
  @IsOptional()
  leftAt?: Date;

  @ApiProperty({
    description: 'Whether the user is active',
    example: true,
  })
  @IsOptional()
  isActive?: boolean;

  @ApiProperty({
    description: 'Whether the user is muted',
    example: true,
  })
  @IsOptional()
  isMuted?: boolean;

  @ApiProperty({
    description: 'Whether the user is pinned',
    example: true,
  })
  isPinned?: boolean;

  @ApiProperty({
    description: 'The unread count',
    example: 0,
  })
  unreadCount?: number;
}

export class ChatMessageDto {
  @ApiProperty({
    description: 'The ID of the conversation',
    example: '123',
  })
  conversationId: string;

  @ApiProperty({
    description: 'The ID of the user',
    example: '123',
  })
  senderId: string;

  @ApiProperty({
    description: 'The content of the message',
    example: 'This is a message',
  })
  content: string;

  @ApiProperty({
    description: 'The type of the message',
    example: 'TEXT',
  })
  type: MessageType;

  @ApiProperty({
    description: 'The created at date',
    example: '2021-01-01',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'The reply to message id',
    example: '123',
  })
  @IsOptional()
  replyToId?: string;

  @ApiProperty({
    description: 'The file url of the message',
    example: 'https://example.com/file.pdf',
  })
  @IsOptional()
  fileUrl?: string;

  @ApiProperty({
    description: 'The file name of the message',
    example: 'file.pdf',
  })
  @IsOptional()
  fileName?: string;

  @ApiProperty({
    description: 'The file size of the message',
    example: 100,
  })
  @IsOptional()
  fileSize?: number;

  @ApiProperty({
    description: 'The file mime type of the message',
    example: 'application/pdf',
  })
  @IsOptional()
  fileMimeType?: string;

  @ApiProperty({
    description: 'The is edited of the message',
    example: true,
  })
  isEdited?: boolean;

  @ApiProperty({
    description: 'The message deliveries',
    example: [
      {
        messageId: '123',
        userId: '123',
        status: 'SENT',
        deliveredAt: '2021-01-01',
        readAt: '2021-01-01',
      },
    ],
  })
  messageDeliveries?: MessageDeliveryDto[];
}

export class CreateChattingDto {
  @ApiProperty({
    description: 'The type of the conversation',
    example: 'DIRECT_MESSAGE',
  })
  type: ConversationType;

  @ApiProperty({
    description: 'The name of the conversation',
    example: 'John Doe',
  })
  @IsOptional()
  name?: string;

  @ApiProperty({
    description: 'The description of the conversation',
    example: 'This is a description of the conversation',
  })
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'The ID of the project',
    example: '123',
  })
  @IsOptional()
  projectId?: string;

  @ApiProperty({
    description: 'The ID of the user who created the conversation',
    example: '123',
  })
  createdBy: string;

  @ApiProperty({
    description: 'Whether the conversation is active',
    example: true,
  })
  @IsOptional()
  isActive?: boolean;

  @ApiProperty({
    description: 'The participants of the conversation',
    example: [
      {
        userId: '123',
        joinedAt: '2021-01-01',
        leftAt: '2021-01-01',
      },
    ],
  })
  participants?: ConversationParticipantDto[];

  @ApiProperty({
    description: 'The chat messages of the conversation',
    example: [
      {
        conversationId: '123',
        senderId: '123',
        content: 'This is a message',
        type: 'TEXT',
        createdAt: '2021-01-01',
        replyToId: '123',
        fileUrl: 'https://example.com/file.pdf',
        fileName: 'file.pdf',
        fileSize: 100,
        fileMimeType: 'application/pdf',
        isEdited: false,
        messageDeliveries: [
          {
            messageId: '123',
            userId: '123',
            status: 'SENT',
            deliveredAt: '2021-01-01',
            readAt: '2021-01-01',
          },
        ],
      },
    ],
  })
  chatMessages: ChatMessageDto[];
}

export class CreateChattingRoomResponseDto {
  @ApiProperty({
    description: 'The ID of the conversation',
    example: '123',
  })
  id: string;

  @ApiProperty({
    description: 'The name of the conversation',
    example: 'John Doe',
  })
  name: string;

  @ApiProperty({
    description: 'The description of the conversation',
    example: 'This is a description of the conversation',
  })
  description: string;

  @ApiProperty({
    description: 'The project ID of the conversation',
    example: '123',
  })
  projectId: string;

  @ApiProperty({
    description: 'The created by of the conversation',
    example: '123',
  })
  createdBy: string;

  @ApiProperty({
    description: 'The participants of the conversation',
    example: [
      {
        conversationId: '123',
        userId: '123',
        joinedAt: '2021-01-01',
        leftAt: '2021-01-01',
        isActive: true,
        isMuted: false,
        isPinned: false,
        unreadCount: 0,
      },
    ],
  })
  participants: ConversationParticipantDto[];
}
export class CreateChattingResponseDto {
  @ApiProperty({
    description: 'The room',
    example: {
      id: '123',
      name: 'John Doe',
      description: 'This is a description of the conversation',
      projectId: '123',
    },
  })
  room: CreateChattingRoomResponseDto;

  @ApiProperty({
    description: 'Whether the room is new',
    example: true,
  })
  isNewRoom: boolean;
}
