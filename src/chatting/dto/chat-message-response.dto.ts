import { ApiProperty } from '@nestjs/swagger';
import { MessageStatus, MessageType } from '@prisma/client';

export class ChatMessageResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  roomId: string;

  @ApiProperty()
  senderId: string;

  @ApiProperty()
  content: string;

  @ApiProperty()
  type: MessageType;

  @ApiProperty()
  timestamp: string;

  @ApiProperty()
  status: MessageStatus;
}
