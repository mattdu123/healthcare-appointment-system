import {
  Body,
  Controller,
  Param,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ChattingService } from './chatting.service';
import { ApiResponse, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import {
  BadRequestResponseDto,
  NotFoundResponseDto,
  InternalServerErrorResponseDto,
  UnauthorizedResponseDto,
} from 'src/modules/common/dto/common-response.dto';
import { Request } from 'express';
import { CreateChattingDto } from './dto/create-chatting.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { JwtAuthGuard } from '../modules/auth/guards/jwt-auth.guard';

interface RequestWithUser extends Request {
  user: {
    id: string;
  };
}

@ApiTags('Chatting')
@Controller('chat')
@ApiResponse({
  status: 400,
  description: 'Bad request',
  type: BadRequestResponseDto,
})
@ApiResponse({
  status: 401,
  description: 'Unauthorized',
  type: UnauthorizedResponseDto,
})
@ApiResponse({
  status: 404,
  description: 'Not Found',
  type: NotFoundResponseDto,
})
@ApiResponse({
  status: 500,
  description: 'Internal server error',
  type: InternalServerErrorResponseDto,
})
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
export class ChattingController {
  constructor(private readonly chattingService: ChattingService) {}

  @Post('rooms/create-or-find')
  async createOrFindRoom(
    @Body() createOrFindRoomDto: CreateChattingDto,
    @Req() req: RequestWithUser
  ) {
    console.log('createOrFindRoom - req.user:', req.user, createOrFindRoomDto);
    console.log(
      'createOrFindRoom - req.headers.authorization:',
      req.headers.authorization
    );

    if (!req.user) {
      throw new Error('User not authenticated - req.user is undefined');
    }

    return this.chattingService.createOrFindRoom(
      createOrFindRoomDto,
      req.user.id
    );
  }

  @Post('rooms/create')
  async createRoom(
    @Body() createRoomDto: CreateChattingDto,
    @Req() req: RequestWithUser
  ) {
    return this.chattingService.create(createRoomDto, req.user.id);
  }

  @Get('rooms')
  async getRooms(@Req() req: RequestWithUser) {
    return this.chattingService.findAll(req.user.id);
  }

  @Get('rooms/:id/messages')
  async getRoomMessages(@Param('id') id: string) {
    return this.chattingService.findOne(id);
  }

  @Post('rooms/:id/messages')
  async sendMessage(
    @Param('id') id: string,
    @Body() sendMessageDto: SendMessageDto,
    @Req() req: RequestWithUser
  ) {
    return this.chattingService.sendMessage(id, sendMessageDto, req.user.id);
  }

  @Get('rooms/project-chat/:projectId/:participantId')
  async getProjectChatRoom(
    @Param('projectId') projectId: string,
    @Param('participantId') participantId: string
  ) {
    return this.chattingService.findProjectChatRoom(projectId, participantId);
  }
}
