import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateProjectRequestDto } from './dto/create-project-request.dto';
import {
  CreateProjectResponseDto,
  CreateProjectResponseDtoWithAppliedProposal,
  ProjectWithApplicationStatusDto,
} from './dto/create-project-response.dto';
import { ApplyProjectRequestDto } from './dto/apply-project-request.dto';
import { AppliedProposalResponseDto } from './dto/application-response.dto';
import { UpdateApplicationStatusDto } from './dto/update-application-status.dto';
import { InviteWorkerDto } from './dto/invite-worker.dto';
import { WorkerWorkHistoryResponseDto } from './dto/work-history-response.dto';
import {
  ProjectStatus,
  NotificationType,
  ProposalStatus,
} from '@prisma/client';
import { ViewProposalResponseDto } from './dto/view-proposals.dto';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  async createProject(
    data: CreateProjectRequestDto,
    userId: string
  ): Promise<CreateProjectResponseDto> {
    // First, find the requester ID from the user ID
    const requester = await this.prisma.requester.findFirst({
      where: { userId },
    });

    if (!requester) {
      throw new Error('User is not a requester');
    }

    const project = await this.prisma.project.create({
      data: {
        ...data,
        requesterId: requester.id,
        status: ProjectStatus.DRAFT,
        deadline:
          data.deadline || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Default to 30 days from now
      },
      include: {
        requester: true,
        appliedProposals: true,
        messages: true,
        notifications: true,
      },
    });

    return project;
  }

  async getProjects(
    userId: string,
    search?: string
  ): Promise<CreateProjectResponseDtoWithAppliedProposal[]> {
    const whereClause: {
      status: ProjectStatus;
      AND?: Array<{
        OR: Array<{
          title?: { contains: string; mode: 'insensitive' };
          description?: { contains: string; mode: 'insensitive' };
          requiredSkills?: { has: string };
        }>;
      }>;
    } = {
      status: ProjectStatus.OPEN,
    };

    if (search) {
      whereClause.AND = [
        {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
            { requiredSkills: { has: search } },
          ],
        },
      ];
    }

    const projects = await this.prisma.project.findMany({
      where: whereClause,
      include: {
        requester: {
          include: {
            user: true,
          },
        },
        appliedProposals: true,
        messages: true,
        notifications: true,
      },
    });

    const worker = await this.prisma.worker.findFirst({
      where: { userId },
    });

    if (!worker) {
      throw new ForbiddenException('User is not a worker');
    }

    // Transform the data to include isApplied flag
    return projects.map((project) => ({
      ...project,
      isApplied: project.appliedProposals.some(
        (proposal) => proposal.workerId === worker.id
      ),
    }));
  }

  async getProjectById(id: string): Promise<CreateProjectResponseDto | null> {
    return this.prisma.project.findUnique({
      where: { id },
      include: {
        requester: true,
        appliedProposals: true,
        messages: true,
        notifications: true,
      },
    });
  }

  async getProjectsByRequesterUserId(
    requesterUserId: string,
    search?: string
  ): Promise<CreateProjectResponseDto[]> {
    const whereClause: {
      requester: { userId: string };
      AND?: Array<{
        OR: Array<{
          title?: { contains: string; mode: 'insensitive' };
          description?: { contains: string; mode: 'insensitive' };
          requiredSkills?: { has: string };
        }>;
      }>;
    } = {
      requester: { userId: requesterUserId },
    };

    if (search) {
      whereClause.AND = [
        {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
            { requiredSkills: { has: search } },
          ],
        },
      ];
    }

    return this.prisma.project.findMany({
      where: whereClause,
      include: {
        requester: true,
        appliedProposals: true,
        messages: true,
        notifications: true,
      },
    });
  }

  // Apply to Project
  async applyToProject(
    projectId: string,
    workerUserId: string,
    data: ApplyProjectRequestDto
  ): Promise<AppliedProposalResponseDto> {
    // Find worker by user ID
    const worker = await this.prisma.worker.findFirst({
      where: { userId: workerUserId },
    });

    if (!worker) {
      throw new ForbiddenException('User is not a worker');
    }

    // Check if project exists and is open
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: { requester: true },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    if (
      project.status !== ProjectStatus.OPEN &&
      project.status !== ProjectStatus.DRAFT
    ) {
      throw new ForbiddenException('Project is not open for applications');
    }

    // Check if worker already applied
    const existingApplication = await this.prisma.appliedProposal.findUnique({
      where: {
        projectId_workerId: {
          projectId,
          workerId: worker.id,
        },
      },
    });

    if (existingApplication) {
      throw new ConflictException('Worker has already applied to this project');
    }

    // Check ID verification requirement
    if (
      project.requireIdVerification &&
      worker.idVerificationStatus !== 'VERIFIED'
    ) {
      throw new ForbiddenException('ID verification required for this project');
    }

    // Create application
    const application = await this.prisma.appliedProposal.create({
      data: {
        projectId,
        requesterId: project.requesterId,
        workerId: worker.id,
        proposal: data.proposal,
        proposedHours: data.proposedHours,
        proposedHourlyRate: data.proposedHourlyRate,
        proposedBudget: data.proposedBudget,
        wasVerifiedAtProposal: worker.idVerificationStatus === 'VERIFIED',
      },
      include: {
        project: {
          select: {
            id: true,
            title: true,
            description: true,
            budgetType: true,
            budget: true,
            hourlyFrom: true,
            hourlyTo: true,
          },
        },
        worker: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
      },
    });

    // Create notification for requester
    await this.prisma.notification.create({
      data: {
        type: NotificationType.NEW_PROPOSAL,
        title: 'New Project Application',
        message: `${application.worker.user?.firstName} ${application.worker.user?.lastName} has applied to your project "${project.title}"`,
        requesterId: project.requesterId,
        projectId: project.id,
        appliedProposalsId: application.id,
      },
    });

    // Return only the fields defined in AppliedProposalResponseDto
    return {
      id: application.id,
      projectId: application.projectId,
      requesterId: application.requesterId,
      workerId: application.workerId,
      status: application.status,
      proposal: application.proposal,
      proposedHours: application.proposedHours,
      proposedHourlyRate: application.proposedHourlyRate,
      wasVerifiedAtProposal: application.wasVerifiedAtProposal,
      appliedAt: application.appliedAt,
      respondedAt: application.respondedAt,
    };
  }

  // Get worker's applied proposals
  async getWorkerAppliedProposals(
    workerUserId: string
  ): Promise<AppliedProposalResponseDto[]> {
    const worker = await this.prisma.worker.findFirst({
      where: { userId: workerUserId },
    });

    if (!worker) {
      throw new ForbiddenException('User is not a worker');
    }

    const appliedProposals = await this.prisma.appliedProposal.findMany({
      where: { workerId: worker.id },
      orderBy: { createdAt: 'desc' },
    });

    // Return only the fields defined in AppliedProposalResponseDto
    return appliedProposals.map((appliedProposal) => ({
      id: appliedProposal.id,
      projectId: appliedProposal.projectId,
      requesterId: appliedProposal.requesterId,
      workerId: appliedProposal.workerId,
      status: appliedProposal.status,
      proposal: appliedProposal.proposal,
      proposedHours: appliedProposal.proposedHours,
      proposedHourlyRate: appliedProposal.proposedHourlyRate,
      wasVerifiedAtProposal: appliedProposal.wasVerifiedAtProposal,
      appliedAt: appliedProposal.appliedAt,
      respondedAt: appliedProposal.respondedAt,
    }));
  }

  // Get project applied proposals (for requester)
  async getProjectAppliedProposals(
    projectId: string,
    requesterUserId: string
  ): Promise<AppliedProposalResponseDto[]> {
    const requester = await this.prisma.requester.findFirst({
      where: { userId: requesterUserId },
    });

    if (!requester) {
      throw new ForbiddenException('User is not a requester');
    }

    // Verify project belongs to requester
    const project = await this.prisma.project.findFirst({
      where: { id: projectId, requesterId: requester.id },
    });

    if (!project) {
      throw new NotFoundException('Project not found or access denied');
    }

    const appliedProposals = await this.prisma.appliedProposal.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
    });

    // Return only the fields defined in AppliedProposalResponseDto
    return appliedProposals.map((appliedProposal) => ({
      id: appliedProposal.id,
      projectId: appliedProposal.projectId,
      requesterId: appliedProposal.requesterId,
      workerId: appliedProposal.workerId,
      status: appliedProposal.status,
      proposal: appliedProposal.proposal,
      proposedHours: appliedProposal.proposedHours,
      proposedHourlyRate: appliedProposal.proposedHourlyRate,
      wasVerifiedAtProposal: appliedProposal.wasVerifiedAtProposal,
      appliedAt: appliedProposal.appliedAt,
      respondedAt: appliedProposal.respondedAt,
    }));
  }

  // Update application status (accept/reject/withdraw)
  async updateApplicationStatus(
    proposalId: string,
    userId: string,
    data: UpdateApplicationStatusDto
  ): Promise<AppliedProposalResponseDto> {
    const application = await this.prisma.appliedProposal.findUnique({
      where: { id: proposalId },
      include: {
        project: {
          include: { requester: true },
        },
        worker: {
          include: { user: true },
        },
      },
    });

    if (!application) {
      throw new NotFoundException('Application not found');
    }

    // Check permissions
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new ForbiddenException('User not found');
    }

    let canUpdate = false;
    let notificationType: NotificationType;
    let notificationTitle: string;
    let notificationMessage: string;

    if (
      user.role === 'REQUESTER' &&
      application.requesterId === application.project.requesterId
    ) {
      // Requester can accept/reject applications
      canUpdate = ['ACCEPTED', 'REJECTED'].includes(data.status);
      notificationType =
        data.status === 'ACCEPTED'
          ? NotificationType.PROPOSAL_ACCEPTED
          : NotificationType.PROPOSAL_REJECTED;
      notificationTitle =
        data.status === 'ACCEPTED'
          ? 'Application Accepted'
          : 'Application Rejected';
      notificationMessage =
        data.status === 'ACCEPTED'
          ? `Your application for "${application.project.title}" has been accepted!`
          : `Your application for "${application.project.title}" has been rejected.`;
    } else if (user.role === 'WORKER' && application.worker.userId === userId) {
      // Worker can withdraw their application
      canUpdate = data.status === 'WITHDRAWN';
      notificationType = NotificationType.PROPOSAL_WITHDRAWN;
      notificationTitle = 'Application Withdrawn';
      notificationMessage = `${application.worker.user?.firstName} ${application.worker.user?.lastName} has withdrawn their application for "${application.project.title}"`;
    } else {
      // Default values to prevent undefined errors
      notificationType = NotificationType.PROPOSAL_REJECTED;
      notificationTitle = 'Application Update';
      notificationMessage = 'Your application status has been updated.';
    }

    if (!canUpdate) {
      throw new ForbiddenException('You cannot update this application status');
    }

    // Update application
    const updatedApplication = await this.prisma.appliedProposal.update({
      where: { id: proposalId },
      data: {
        status: data.status,
      },
    });

    // Create notification
    await this.prisma.notification.create({
      data: {
        type: notificationType,
        title: notificationTitle,
        message: notificationMessage,
        workerId: application.workerId,
        requesterId: application.requesterId,
        projectId: application.projectId,
        appliedProposalsId: application.id,
      },
    });

    // Return only the fields defined in AppliedProposalResponseDto
    return {
      id: updatedApplication.id,
      projectId: updatedApplication.projectId,
      requesterId: updatedApplication.requesterId,
      workerId: updatedApplication.workerId,
      status: updatedApplication.status,
      proposal: updatedApplication.proposal,
      proposedHours: updatedApplication.proposedHours,
      proposedHourlyRate: updatedApplication.proposedHourlyRate,
      wasVerifiedAtProposal: updatedApplication.wasVerifiedAtProposal,
      appliedAt: updatedApplication.appliedAt,
      respondedAt: updatedApplication.respondedAt,
    };
  }

  // Invite workers to project
  async inviteWorkersToProject(
    projectId: string,
    requesterUserId: string,
    data: InviteWorkerDto
  ): Promise<InviteWorkerDto> {
    const requester = await this.prisma.requester.findFirst({
      where: { userId: requesterUserId },
    });

    if (!requester) {
      throw new ForbiddenException('User is not a requester');
    }

    // Verify project belongs to requester
    const project = await this.prisma.project.findFirst({
      where: { id: projectId, requesterId: requester.id },
    });

    if (!project) {
      throw new NotFoundException('Project not found or access denied');
    }

    if (
      project.status !== ProjectStatus.OPEN &&
      project.status !== ProjectStatus.DRAFT &&
      project.status !== ProjectStatus.IN_PROGRESS
    ) {
      throw new ForbiddenException('Project is not open for applications');
    }

    const applications: AppliedProposalResponseDto[] = [];

    // Check if worker exists
    console.log('Checking if worker exists', data.workerUserId, data.message);
    const worker = await this.prisma.worker.findUnique({
      where: { userId: data.workerUserId },
      include: { user: true },
    });

    if (!worker) {
      console.log('Worker does not exist');
      throw new NotFoundException('Worker not found');
    }

    // Check if already applied or invited
    const existingApplication = await this.prisma.appliedProposal.findUnique({
      where: {
        projectId_workerId: {
          projectId,
          workerId: worker.id,
        },
      },
    });

    if (existingApplication) {
      console.log('Worker already applied or invited');
      throw new ConflictException('Worker already applied or invited');
    }

    // Create invitation application
    const application = await this.prisma.appliedProposal.create({
      data: {
        projectId,
        requesterId: requester.id,
        workerId: worker.id,
        status: ProposalStatus.INVITED,
        proposal:
          data.message || `You have been invited to work on "${project.title}"`,
        proposedHours: undefined,
        wasVerifiedAtProposal: worker.idVerificationStatus === 'VERIFIED',
      },
    });

    // Create notification for worker
    await this.prisma.notification.create({
      data: {
        type: NotificationType.NEW_PROPOSAL,
        title: 'Project Invitation',
        message: `You have been invited to work on "${project.title}"`,
        workerId: worker.id,
        requesterId: requester.id,
        projectId,
        appliedProposalsId: application.id,
      },
    });

    // Add only the fields defined in AppliedProposalResponseDto
    applications.push({
      id: application.id,
      projectId: application.projectId,
      requesterId: application.requesterId,
      workerId: application.workerId,
      status: application.status,
      proposal: application.proposal,
      proposedHours: application.proposedHours,
      proposedHourlyRate: application.proposedHourlyRate,
      wasVerifiedAtProposal: application.wasVerifiedAtProposal,
      appliedAt: application.appliedAt,
      respondedAt: application.respondedAt,
    });

    return applications as unknown as InviteWorkerDto;
  }

  // Get worker's work history
  async getWorkerProjectHistory(
    workerId: string
  ): Promise<WorkerWorkHistoryResponseDto> {
    const worker = await this.prisma.worker.findUnique({
      where: { id: workerId },
      include: {
        user: true,
        workHistory: {
          orderBy: { startDate: 'desc' },
        },
      },
    });

    if (!worker) {
      throw new NotFoundException('Worker not found');
    }

    // Calculate total experience in months
    let totalExperience = 0;
    for (const history of worker.workHistory) {
      const start = new Date(history.startDate);
      const end = history.endDate ? new Date(history.endDate) : new Date();
      const months =
        (end.getFullYear() - start.getFullYear()) * 12 +
        (end.getMonth() - start.getMonth());
      totalExperience += Math.max(0, months);
    }
    const projects = await this.prisma.project.findMany({
      where: {
        id: { in: worker.workHistory.map((history) => history.projectId) },
      },
    });

    return {
      workerId: worker.id,
      workerName: `${worker.user?.firstName} ${worker.user?.lastName}`,
      totalExperience,
      workHistory: worker.workHistory.map((history) => ({
        id: history.id,
        startDate: history.startDate,
        endDate: history.endDate,
        projectId: history.projectId,
        projectName:
          projects.find((project) => project.id === history.projectId)?.title ||
          'Unknown Project',
        requesterId: history.requesterId,
        createdAt: history.createdAt,
        updatedAt: history.updatedAt,
      })),
    };
  }

  // Get worker's work history by user ID
  async getWorkerWorkHistoryByUserId(
    userId: string
  ): Promise<WorkerWorkHistoryResponseDto> {
    const worker = await this.prisma.worker.findFirst({
      where: { userId },
    });

    if (!worker) {
      throw new NotFoundException('Worker not found');
    }

    return this.getWorkerProjectHistory(worker.id);
  }

  async getProjectsWithApplicationStatus(
    workerUserId: string,
    search?: string
  ): Promise<ProjectWithApplicationStatusDto[]> {
    // First, find the worker by user ID
    const worker = await this.prisma.worker.findFirst({
      where: { userId: workerUserId },
    });

    if (!worker) {
      throw new ForbiddenException('User is not a worker');
    }

    let whereClause = {};

    if (search) {
      whereClause = {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
          { requiredSkills: { has: search } },
        ],
      };
    }

    const projects = await this.prisma.project.findMany({
      where: whereClause,
      include: {
        requester: {
          include: {
            user: true,
          },
        },
        appliedProposals: {
          where: { workerId: worker.id },
          include: {
            worker: {
              include: {
                user: true,
              },
            },
          },
        },
        messages: true,
        notifications: true,
      },
    });

    // Transform the data to include isApplied flag and worker application details
    return projects.map((project) => ({
      id: project.id,
      title: project.title,
      requiredSkills: project.requiredSkills,
      scope: project.scope,
      level: project.level,
      description: project.description,
      budgetType: project.budgetType,
      hourlyFrom: project.hourlyFrom,
      hourlyTo: project.hourlyTo,
      budget: project.budget,
      estimatedHours: project.estimatedHours,
      deadline: project.deadline,
      status: project.status,
      requester: project.requester,
      appliedProposals: project.appliedProposals,
      messages: project.messages,
      notifications: project.notifications,
      isActive: project.isActive,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
      isApplied: project.appliedProposals.length > 0,
      workerApplication:
        project.appliedProposals.length > 0
          ? project.appliedProposals[0]
          : undefined,
    }));
  }

  async getViewProposals(
    projectId: string
  ): Promise<ViewProposalResponseDto[]> {
    const proposals = await this.prisma.appliedProposal.findMany({
      where: { projectId },
      include: {
        worker: {
          include: { user: true },
        },
        project: true,
      },
    });

    return proposals.map((proposal) => ({
      firstName: proposal.worker.user?.firstName || '',
      country: proposal.worker.country,
      title: proposal.worker.title,
      completedJobs: proposal?.worker?.totalProjects,
      totalHours: proposal?.worker?.totalHours,
      skills: proposal.worker.skills,
      hourlyRate: proposal.worker.hourlyRate,
      proposal: proposal.proposal,
      userId: proposal.worker.user?.id || '',
      projectId: proposal.projectId,
      projectName: proposal.project.title,
    }));
  }
}
