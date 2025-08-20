import {
  ApiBearerAuth,
  ApiBody,
  ApiQuery,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { Role } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { CreateProjectRequestDto } from './dto/create-project-request.dto';
import {
  BadRequestResponseDto,
  UnauthorizedResponseDto,
  InternalServerErrorResponseDto,
  NotFoundResponseDto,
} from '../common/dto';
import {
  CreateProjectResponseDto,
  CreateProjectResponseDtoWithAppliedProposal,
  ProjectWithApplicationStatusDto,
} from './dto/create-project-response.dto';
import { ApplyProjectRequestDto } from './dto/apply-project-request.dto';
import { UpdateApplicationStatusDto } from './dto/update-application-status.dto';
import { InviteWorkerDto } from './dto/invite-worker.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AppliedProposalResponseDto } from './dto/application-response.dto';
import { WorkerWorkHistoryResponseDto } from './dto/work-history-response.dto';
import { ViewProposalResponseDto } from './dto/view-proposals.dto';
import { WorkerProposalsOffersResponseDto } from './dto/worker-proposals-offers.dto';

interface RequestWithUser extends Request {
  user: {
    id: string;
  };
}

@ApiTags('Projects')
@Controller('projects')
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
export class ProjectsController {
  constructor(private projectsService: ProjectsService) {}

  @Post('create')
  @Roles(Role.REQUESTER, Role.ADMIN)
  @HttpCode(200)
  @ApiOperation({ summary: 'Create a project' })
  @ApiBody({ type: CreateProjectRequestDto })
  @ApiResponse({
    status: 200,
    description: 'Project created successfully',
    type: CreateProjectResponseDto,
  })
  async createProject(
    @Body() data: CreateProjectRequestDto,
    @Req() req: RequestWithUser
  ) {
    return this.projectsService.createProject(data, req.user.id);
  }

  @Get()
  @Roles(Role.REQUESTER, Role.ADMIN, Role.WORKER)
  @HttpCode(200)
  @ApiOperation({ summary: 'Get all projects' })
  @ApiQuery({
    name: 'search',
    type: String,
    required: false,
    description: 'Search projects by name, description, or requester name',
  })
  @ApiResponse({
    status: 200,
    description: 'Projects fetched successfully',
    type: [CreateProjectResponseDto],
  })
  async getProjects(
    @Request() req: RequestWithUser,
    @Query('search') search?: string
  ): Promise<CreateProjectResponseDtoWithAppliedProposal[]> {
    return this.projectsService.getProjects(req.user.id, search);
  }

  @Get('with-application-status')
  @Roles(Role.WORKER)
  @HttpCode(200)
  @ApiOperation({
    summary: 'Get all projects with application status for current worker',
  })
  @ApiQuery({
    name: 'search',
    type: String,
    required: false,
    description: 'Search projects by name, description, or required skills',
  })
  @ApiResponse({
    status: 200,
    description: 'Projects with application status fetched successfully',
    type: [ProjectWithApplicationStatusDto],
  })
  async getProjectsWithApplicationStatus(
    @Request() req: RequestWithUser,
    @Query('search') search?: string
  ): Promise<ProjectWithApplicationStatusDto[]> {
    return this.projectsService.getProjectsWithApplicationStatus(
      req.user.id,
      search
    );
  }

  @Get(':id')
  @Roles(Role.REQUESTER, Role.ADMIN, Role.WORKER)
  @HttpCode(200)
  @ApiOperation({ summary: 'Get a project by id' })
  @ApiResponse({ status: 200, description: 'Project fetched successfully' })
  async getProjectById(@Param('id') id: string) {
    return this.projectsService.getProjectById(id);
  }

  @Get('by-requester/:requesterUserId')
  @Roles(Role.REQUESTER, Role.ADMIN)
  @HttpCode(200)
  @ApiOperation({ summary: 'Get all projects by requester id' })
  @ApiQuery({
    name: 'search',
    type: String,
    required: false,
    description: 'Search projects by name, description, or requester name',
  })
  @ApiResponse({
    status: 200,
    description: 'Projects fetched successfully',
    type: [CreateProjectResponseDto],
  })
  async getProjectsByRequesterUserId(
    @Param('requesterUserId') requesterUserId: string,
    @Query('search') search?: string
  ): Promise<CreateProjectResponseDto[]> {
    return this.projectsService.getProjectsByRequesterUserId(
      requesterUserId,
      search
    );
  }

  // New endpoints for project applications
  @Post(':id/apply')
  @Roles(Role.WORKER)
  @HttpCode(200)
  @ApiOperation({ summary: 'Apply to a project' })
  @ApiBody({ type: ApplyProjectRequestDto })
  @ApiResponse({
    status: 200,
    description: 'Applied to project successfully',
    type: AppliedProposalResponseDto,
  })
  async applyToProject(
    @Param('id') projectId: string,
    @Body() applyProjectDto: ApplyProjectRequestDto,
    @Request() req: RequestWithUser
  ) {
    return this.projectsService.applyToProject(
      projectId,
      req.user.id,
      applyProjectDto
    );
  }

  @Get('applied-proposals/worker')
  @Roles(Role.WORKER)
  @HttpCode(200)
  @ApiOperation({ summary: 'Get all applied proposals for a worker' })
  @ApiResponse({
    status: 200,
    description: 'Applied proposals fetched successfully',
    type: [AppliedProposalResponseDto],
  })
  async getWorkerAppliedProposals(@Request() req: RequestWithUser) {
    return this.projectsService.getWorkerAppliedProposals(req.user.id);
  }

  @Get('worker/proposals-and-offers')
  @Roles(Role.WORKER)
  @HttpCode(200)
  @ApiOperation({ summary: 'Get worker proposals and offers' })
  @ApiResponse({
    status: 200,
    description: 'Worker proposals and offers fetched successfully',
    type: WorkerProposalsOffersResponseDto,
  })
  async getWorkerProposalsAndOffers(@Request() req: RequestWithUser) {
    return this.projectsService.getWorkerProposalsAndOffers(req.user.id);
  }

  @Get(':id/applied-proposals')
  @Roles(Role.REQUESTER, Role.ADMIN, Role.WORKER)
  @HttpCode(200)
  @ApiOperation({ summary: 'Get all applied proposals for a project' })
  @ApiResponse({
    status: 200,
    description: 'Applied proposals fetched successfully',
    type: [AppliedProposalResponseDto],
  })
  async getProjectAppliedProposals(
    @Param('id') projectId: string,
    @Request() req: RequestWithUser
  ) {
    return this.projectsService.getProjectAppliedProposals(
      projectId,
      req.user.id
    );
  }

  @Post('applied-proposals/:proposalId/status')
  @Roles(Role.REQUESTER, Role.ADMIN)
  @HttpCode(200)
  @ApiOperation({ summary: 'Update the status of an application' })
  @ApiBody({ type: UpdateApplicationStatusDto })
  @ApiResponse({
    status: 200,
    description: 'Application status updated successfully',
    type: AppliedProposalResponseDto,
  })
  async updateApplicationStatus(
    @Param('proposalId') proposalId: string,
    @Body() updateStatusDto: UpdateApplicationStatusDto,
    @Request() req: RequestWithUser
  ) {
    return this.projectsService.updateApplicationStatus(
      proposalId,
      req.user.id,
      updateStatusDto
    );
  }

  @Post(':id/invite')
  @Roles(Role.REQUESTER, Role.ADMIN)
  @HttpCode(200)
  @ApiOperation({ summary: 'Invite workers to a project' })
  @ApiBody({ type: InviteWorkerDto })
  @ApiResponse({
    status: 200,
    description: 'Workers invited to project successfully',
    type: InviteWorkerDto,
  })
  async inviteWorkersToProject(
    @Param('id') projectId: string,
    @Body() inviteWorkerDto: InviteWorkerDto,
    @Request() req: RequestWithUser
  ) {
    return this.projectsService.inviteWorkersToProject(
      projectId,
      req.user.id,
      inviteWorkerDto
    );
  }

  // Work history endpoints
  @Get('workers/:workerId/history')
  @Roles(Role.REQUESTER, Role.ADMIN, Role.WORKER)
  @HttpCode(200)
  @ApiOperation({ summary: 'Get the work history of a worker' })
  @ApiResponse({
    status: 200,
    description: 'Work history fetched successfully',
    type: WorkerWorkHistoryResponseDto,
  })
  async getWorkerProjectHistory(@Param('workerUserId') workerUserId: string) {
    return this.projectsService.getWorkerProjectHistory(workerUserId);
  }

  @Get('workers/history/me')
  @Roles(Role.WORKER)
  @HttpCode(200)
  @ApiOperation({ summary: 'Get the work history of the current user' })
  @ApiResponse({
    status: 200,
    description: 'Work history fetched successfully',
    type: WorkerWorkHistoryResponseDto,
  })
  async getWorkerWorkHistoryByUserId(@Request() req: RequestWithUser) {
    return this.projectsService.getWorkerWorkHistoryByUserId(req.user.id);
  }

  @Get(':id/view-proposals')
  @Roles(Role.REQUESTER, Role.ADMIN)
  @HttpCode(200)
  @ApiOperation({ summary: 'Get all proposals for a project' })
  @ApiResponse({
    status: 200,
    description: 'Proposals fetched successfully',
    type: [ViewProposalResponseDto],
  })
  async getViewProposals(@Param('id') id: string) {
    return this.projectsService.getViewProposals(id);
  }

  @Get(':id/worker/:workerUserId/application-status')
  @Roles(Role.REQUESTER, Role.ADMIN)
  @HttpCode(200)
  @ApiOperation({ summary: 'Check if a worker has applied to a project' })
  @ApiResponse({
    status: 200,
    description: 'Application status checked successfully',
    schema: {
      type: 'object',
      properties: {
        hasApplied: { type: 'boolean' },
        applicationStatus: {
          type: 'string',
          enum: [
            'PENDING',
            'ACCEPTED',
            'REJECTED',
            'WITHDRAWN',
            'INVITED',
            'DECLINED',
          ],
        },
        applicationId: { type: 'string' },
        appliedAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  async checkWorkerApplicationStatus(
    @Param('id') projectId: string,
    @Param('workerUserId') workerUserId: string,
    @Request() req: RequestWithUser
  ) {
    return this.projectsService.checkWorkerApplicationStatus(
      projectId,
      workerUserId,
      req.user.id
    );
  }
}
