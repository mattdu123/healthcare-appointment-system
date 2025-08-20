import { Controller, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  BadRequestResponseDto,
  InternalServerErrorResponseDto,
  NotFoundResponseDto,
} from '../common/dto';
import { UnauthorizedResponseDto } from '../auth/dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { PersonaService } from '../persona/persona.service';
import { CreateInquiryResponseDto } from './dto/create-inquiry-response.dto';

interface RequestWithUser extends Request {
  user: {
    id: string;
    email: string;
  };
}

@ApiTags('Identity Verification')
@Controller('identity-verification')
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
export class IdentityVerificationController {
  constructor(private personaService: PersonaService) {}

  @Post('create-inquiry')
  @Roles(Role.REQUESTER, Role.WORKER)
  @HttpCode(201)
  @ApiOperation({ summary: 'Create a project' })
  @ApiResponse({
    status: 201,
    description: 'Inquiry created successfully',
    type: CreateInquiryResponseDto,
  })
  async createInquiry(@Req() req: RequestWithUser) {
    return this.personaService.createInquiry({
      id: req.user.id,
      email: req.user.email,
    });
  }
}
