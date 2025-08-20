import {
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Body,
  Query,
  Request,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { UsersService } from './users.service';
import {
  RequestersResponseDto,
  UsersResponseDto,
  CreateRequesterRequestDto,
  CreateRequesterResponseDto,
  CreateWorkerRequestDto,
  CreateWorkerResponseDto,
  UpdateRequesterRequestDto,
  UpdateRequesterResponseDto,
} from './dto';
import { UnauthorizedResponseDto } from '../auth/dto/common-response.dto';
import {
  InternalServerErrorResponseDto,
  NotFoundResponseDto,
  BadRequestResponseDto,
} from '../common/dto/common-response.dto';
import {
  UpdateWorkerRequestDto,
  WorkersResponseDto,
} from './dto/workers-response.dto';

interface RequestWithUser extends Request {
  user: {
    id: string;
  };
}

@ApiTags('Users')
@Controller('users')
@ApiBearerAuth('access-token')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  @Roles(Role.ADMIN, Role.REQUESTER, Role.WORKER)
  @HttpCode(200)
  @ApiOperation({ summary: 'Get all users ' })
  @ApiResponse({
    status: 200,
    description: 'The list of users',
    type: [UsersResponseDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
    type: UnauthorizedResponseDto,
  })
  async findAll() {
    return this.usersService.findAll();
  }

  @Get('requesters')
  @Roles(Role.ADMIN, Role.REQUESTER, Role.WORKER)
  @HttpCode(200)
  @ApiOperation({ summary: 'Get all requesters' })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search query for requester name',
  })
  @ApiResponse({
    status: 200,
    description: 'The list of requesters',
    type: [RequestersResponseDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
    type: UnauthorizedResponseDto,
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
    type: InternalServerErrorResponseDto,
  })
  async findAllRequesters(@Query('search') search?: string) {
    return this.usersService.findAllRequesters({ search });
  }

  @Get('requesters/:id')
  @Roles(Role.ADMIN, Role.REQUESTER, Role.WORKER)
  @HttpCode(200)
  @ApiOperation({ summary: 'Get a requester by ID' })
  @ApiResponse({
    status: 200,
    description: 'The requester details',
    type: RequestersResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
    type: UnauthorizedResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Requester not found',
    type: NotFoundResponseDto,
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
    type: InternalServerErrorResponseDto,
  })
  async findOneRequester(@Param('id') id: string) {
    return this.usersService.findRequesterById(id);
  }

  @Get('workers')
  @Roles(Role.ADMIN, Role.REQUESTER, Role.WORKER)
  @HttpCode(200)
  @ApiOperation({ summary: 'Get all workers' })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search query for worker name',
  })
  @ApiResponse({
    status: 200,
    description: 'The list of workers',
    type: [WorkersResponseDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
    type: UnauthorizedResponseDto,
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
    type: InternalServerErrorResponseDto,
  })
  async findAllWorkers(@Query('search') search?: string) {
    return this.usersService.findAllWorkers({ search });
  }

  @Get('workers/:id')
  @Roles(Role.ADMIN, Role.REQUESTER, Role.WORKER)
  @HttpCode(200)
  @ApiOperation({ summary: 'Get a worker by ID' })
  @ApiResponse({
    status: 200,
    description: 'The worker details',
    type: WorkersResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
    type: UnauthorizedResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Worker not found',
    type: NotFoundResponseDto,
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
    type: InternalServerErrorResponseDto,
  })
  async findOneWorker(@Param('id') id: string) {
    return this.usersService.findWorkerById(id);
  }

  @Get('workers/not-invited/by-me')
  @Roles(Role.REQUESTER)
  @HttpCode(200)
  @ApiOperation({
    summary: 'Get all workers not invited by the current requester',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search query for worker name or email',
  })
  @ApiResponse({
    status: 200,
    description: 'The list of workers not invited by the requester',
    type: [WorkersResponseDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
    type: UnauthorizedResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - User is not a requester',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
    type: InternalServerErrorResponseDto,
  })
  async findWorkersNotInvitedByMe(
    @Request() req: RequestWithUser,
    @Query('search') search?: string
  ) {
    return this.usersService.findWorkersNotInvitedByRequester(req.user.id, {
      search,
    });
  }

  @Get('hired-history')
  @Roles(Role.REQUESTER)
  @HttpCode(200)
  @ApiOperation({
    summary: 'Get hired history for the current requester',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number for pagination',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of items per page',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    type: String,
    description:
      'Filter by contract status (ACTIVE, COMPLETED, CANCELLED, etc.)',
  })
  @ApiQuery({
    name: 'workerName',
    required: false,
    type: String,
    description: 'Search by worker name',
  })
  @ApiResponse({
    status: 200,
    description: 'The hired history for the requester',
    type: Object,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
    type: UnauthorizedResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - User is not a requester',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
    type: InternalServerErrorResponseDto,
  })
  async getHiredHistory(
    @Request() req: RequestWithUser,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
    @Query('workerName') workerName?: string
  ) {
    return this.usersService.getHiredHistory(req.user.id, {
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 10,
      status,
      workerName,
    });
  }

  @Post('workers/:id')
  @Roles(Role.ADMIN, Role.REQUESTER, Role.WORKER)
  @HttpCode(200)
  @ApiOperation({ summary: 'Update a worker by ID' })
  @ApiResponse({
    status: 200,
    description: 'The worker details',
    type: WorkersResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
    type: UnauthorizedResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Worker not found',
    type: NotFoundResponseDto,
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
    type: InternalServerErrorResponseDto,
  })
  async updateWorker(
    @Param('id') id: string,
    @Body() updateWorkerDto: UpdateWorkerRequestDto
  ) {
    return this.usersService.updateWorker(id, updateWorkerDto);
  }

  @Post('requesters/:id')
  @Roles(Role.ADMIN, Role.REQUESTER)
  @HttpCode(200)
  @ApiOperation({ summary: 'Update a requester by ID' })
  @ApiResponse({
    status: 200,
    description: 'The requester details',
    type: UpdateRequesterResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
    type: UnauthorizedResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Requester not found',
    type: NotFoundResponseDto,
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
    type: InternalServerErrorResponseDto,
  })
  async updateRequester(
    @Param('id') id: string,
    @Body() updateRequesterDto: UpdateRequesterRequestDto
  ) {
    return this.usersService.updateRequester(id, updateRequesterDto);
  }

  @Get(':id')
  @HttpCode(200)
  @Roles(Role.ADMIN, Role.REQUESTER, Role.WORKER)
  @ApiOperation({ summary: 'Get a user by ID' })
  @ApiResponse({
    status: 200,
    description: 'The user details',
    type: UsersResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
    type: UnauthorizedResponseDto,
  })
  async findOne(@Param('id') id: string) {
    return this.usersService.findById(id);
  }

  @Post('requester')
  @Roles(Role.ADMIN, Role.REQUESTER)
  @HttpCode(201)
  @ApiOperation({ summary: 'Create a new requester' })
  @ApiBody({ type: CreateRequesterRequestDto })
  @ApiResponse({
    status: 201,
    description: 'Requester created successfully',
    type: CreateRequesterResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid data provided',
    type: BadRequestResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
    type: UnauthorizedResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Conflict - User with this email already exists',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
    type: InternalServerErrorResponseDto,
  })
  async createRequester(@Body() createRequesterDto: CreateRequesterRequestDto) {
    return this.usersService.createRequester(createRequesterDto);
  }

  @Post('worker')
  @Roles(Role.ADMIN, Role.WORKER)
  @HttpCode(201)
  @ApiOperation({ summary: 'Create a new worker' })
  @ApiBody({ type: CreateWorkerRequestDto })
  @ApiResponse({
    status: 201,
    description: 'Worker created successfully',
    type: CreateWorkerResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid data provided',
    type: BadRequestResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
    type: UnauthorizedResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Conflict - User with this email already exists',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
    type: InternalServerErrorResponseDto,
  })
  async createWorker(@Body() createWorkerDto: CreateWorkerRequestDto) {
    return this.usersService.createWorker(createWorkerDto);
  }
}
