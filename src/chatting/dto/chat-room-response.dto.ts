import { ApiProperty } from '@nestjs/swagger';
import { ConversationType, Role } from '@prisma/client';

export class ChatRoomParticipantDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  firstName: string;

  @ApiProperty()
  lastName: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  role: Role;

  @ApiProperty()
  country: string;

  @ApiProperty()
  pictureUrl?: string;

  @ApiProperty()
  isOnline?: boolean;

  @ApiProperty()
  avatar?: string;
}

export class ChatRoomMessageDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  content: string;

  @ApiProperty()
  senderId: string;

  @ApiProperty()
  timestamp: string;

  @ApiProperty()
  type: string;

  @ApiProperty()
  status: string;
}

export class ChatRoomResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty({ type: [ChatRoomParticipantDto] })
  participants: ChatRoomParticipantDto[];

  @ApiProperty({ required: false })
  lastMessage?: ChatRoomMessageDto;

  @ApiProperty()
  unreadCount: number;

  @ApiProperty()
  updatedAt: string;

  @ApiProperty()
  createdAt: string;

  @ApiProperty({ enum: ['DIRECT_MESSAGE', 'GROUP_CHAT', 'PROJECT_CHAT'] })
  type: ConversationType;
}
