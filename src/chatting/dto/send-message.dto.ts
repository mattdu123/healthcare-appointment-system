import { ApiProperty } from '@nestjs/swagger';
import { MessageType } from '@prisma/client';
import { IsString, IsEnum, IsOptional } from 'class-validator';

export class SendMessageDto {
  @ApiProperty({
    description: 'The ID of the room/conversation',
    example: 'room-123',
  })
  @IsString()
  roomId: string;

  @ApiProperty({
    description: 'The content of the message',
    example: 'Hello, how are you?',
  })
  @IsString()
  content: string;

  @ApiProperty({
    description: 'The type of the message',
    example: 'TEXT',
    enum: MessageType,
  })
  @IsEnum(MessageType)
  type: MessageType;

  @ApiProperty({
    description: 'The ID of the message being replied to',
    example: 'msg-123',
    required: false,
  })
  @IsString()
  @IsOptional()
  replyToId?: string;

  @ApiProperty({
    description: 'File URL if the message contains a file',
    example: 'https://example.com/file.pdf',
    required: false,
  })
  @IsString()
  @IsOptional()
  fileUrl?: string;

  @ApiProperty({
    description: 'File name if the message contains a file',
    example: 'document.pdf',
    required: false,
  })
  @IsString()
  @IsOptional()
  fileName?: string;

  @ApiProperty({
    description: 'File size in bytes',
    example: 1024,
    required: false,
  })
  @IsOptional()
  fileSize?: number;

  @ApiProperty({
    description: 'File MIME type',
    example: 'application/pdf',
    required: false,
  })
  @IsString()
  @IsOptional()
  fileMimeType?: string;
}

export class SendMessageResponseDto {
  @ApiProperty({
    description: 'The ID of the message',
    example: 'msg-123',
  })
  @IsString()
  id: string;

  @ApiProperty({
    description: 'The ID of the conversation',
    example: 'conv-123',
  })
  @IsString()
  conversationId: string;

  @ApiProperty({
    description: 'The ID of the sender',
    example: 'user-123',
  })
  @IsString()
  senderId: string;

  @ApiProperty({
    description: 'The content of the message',
    example: 'Hello, how are you?',
  })
  @IsString()
  content: string;
}
