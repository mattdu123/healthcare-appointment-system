import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  Prisma,
  Role,
  Talent_Badge,
  User,
  ProposalStatus,
  ContractStatus,
} from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { RequestersResponseDto } from './dto/requesters-response.dto';
import {
  UpdateWorkerRequestDto,
  WorkersResponseDto,
} from './dto/workers-response.dto';
import { CreateRequesterRequestDto } from './dto/create-requester-request.dto';
import { CreateWorkerRequestDto } from './dto/create-worker-request.dto';
import { CreateRequesterResponseDto } from './dto/create-requester-response.dto';
import { CreateWorkerResponseDto } from './dto/create-worker-response.dto';
import {
  UpdateRequesterRequestDto,
  UpdateRequesterResponseDto,
} from './dto/requesters-response.dto';
import { ContractResponseDto } from './dto/contract-response.dto';

export type USER = Prisma.UserGetPayload<{
  select: {
    id: true;
    email: true;
    firstName: true;
    lastName: true;
    role: true;
    country: true;
    createdAt: true;
    updatedAt: true;
    identityVerificationStatus: true;
    inquiryId: true;
  };
}>;

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findFirst({
      where: {
        email,
      },
      select: {
        id: true,
        email: true,
        password: true,
        firstName: true,
        lastName: true,
        role: true,
        country: true,
        createdAt: true,
        updatedAt: true,
        resetPassword: true,
        resetPasswordExpires: true,
        refinePassword: true,
        passwordChangedAt: true,
        isActive: true,
        identityVerificationStatus: true,
        inquiryId: true,
      },
    });
  }

  async findWorkerById(id: string): Promise<WorkersResponseDto | null> {
    const worker = await this.prisma.worker.findUnique({
      where: {
        userId: id,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
            country: true,
            createdAt: true,
            updatedAt: true,
          },
        },
        languages: {
          select: {
            name: true,
            level: true,
            workerId: true,
          },
        },
      },
    });

    if (!worker) {
      return null;
    }

    return {
      id: worker.user!.id,
      email: worker.user!.email,
      firstName: worker.user!.firstName,
      lastName: worker.user!.lastName,
      role: worker.user!.role,
      country: worker.user!.country,
      createdAt: worker.user!.createdAt,
      updatedAt: worker.user!.updatedAt,
      city: worker.city,
      state: worker.state,
      zipCode: worker.zipCode,
      pictureUrl: worker.pictureUrl || '',
      title: worker.title,
      skills: worker.skills || [],
      hourlyRate: worker.hourlyRate || 0,
      overview: worker.overview,
      category: worker.category || [],
      speciality: worker.speciality || [],
      languages: worker.languages || [],
      streetAddress: worker.streetAddress,
      totalHours: worker.totalHours,
      totalProjects: worker.totalProjects,
      totalEarnings: worker.totalEarnings,
      talentBadge: worker.talentBadge || Talent_Badge.RISING_TALENT,
    };
  }

  async updateWorker(
    id: string,
    data: UpdateWorkerRequestDto
  ): Promise<WorkersResponseDto> {
    // First check if the user exists
    const existingUser = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        country: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!existingUser) {
      throw new NotFoundException('User not found');
    }

    // Check if the worker profile exists
    const existingWorker = await this.prisma.worker.findUnique({
      where: { userId: id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
            country: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    });

    if (data.country) {
      await this.prisma.user.update({
        where: { id: id },
        data: { country: data.country },
      });
    }

    let updatedWorker;

    if (existingWorker) {
      // Worker profile exists, update it
      // First, delete existing languages for this worker
      await this.prisma.language.deleteMany({
        where: { workerId: existingWorker.id },
      });

      // Update the worker with the provided data
      updatedWorker = await this.prisma.worker.update({
        where: { userId: id },
        data: {
          title: data.title,
          overview: data.overview,
          skills: data.skills,
          category: data.category,
          speciality: data.speciality,
          country: data.country,
          streetAddress: data.streetAddress,
          city: data.city,
          state: data.state,
          zipCode: data.zipCode,
          pictureUrl: data.pictureUrl,
          hourlyRate: Number(data.hourlyRate),
          languages: {
            create: data.languages.map((language) => ({
              name: language.name,
              level: language.level,
            })),
          },
          talentBadge: data.talentBadge,
        },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              role: true,
              country: true,
              createdAt: true,
              updatedAt: true,
            },
          },
          languages: {
            select: {
              name: true,
              level: true,
              workerId: true,
            },
          },
        },
      });
    } else {
      // Worker profile doesn't exist, create it
      updatedWorker = await this.prisma.worker.create({
        data: {
          userId: id,
          title: data.title,
          overview: data.overview,
          skills: data.skills,
          category: data.category,
          speciality: data.speciality,
          country: data.country,
          streetAddress: data.streetAddress,
          city: data.city,
          state: data.state,
          zipCode: data.zipCode,
          pictureUrl: data.pictureUrl,
          hourlyRate: Number(data.hourlyRate),
          languages: {
            create: data.languages.map((language) => ({
              name: language.name,
              level: language.level,
            })),
          },
          talentBadge: data.talentBadge,
        },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              role: true,
              country: true,
              createdAt: true,
              updatedAt: true,
            },
          },
          languages: {
            select: {
              name: true,
              level: true,
              workerId: true,
            },
          },
        },
      });
    }

    // Return the updated worker in the expected DTO format
    return {
      id: updatedWorker.user!.id,
      email: updatedWorker.user!.email,
      firstName: updatedWorker.user!.firstName,
      lastName: updatedWorker.user!.lastName,
      role: updatedWorker.user!.role,
      country: updatedWorker.user!.country,
      createdAt: updatedWorker.user!.createdAt,
      updatedAt: updatedWorker.user!.updatedAt,
      city: updatedWorker.city,
      state: updatedWorker.state,
      zipCode: updatedWorker.zipCode,
      pictureUrl: updatedWorker.pictureUrl || '',
      title: updatedWorker.title,
      overview: updatedWorker.overview,
      skills: updatedWorker.skills || [],
      hourlyRate: updatedWorker.hourlyRate || 0,
      category: updatedWorker.category || [],
      speciality: updatedWorker.speciality || [],
      languages: updatedWorker.languages || [],
      streetAddress: updatedWorker.streetAddress,
      totalHours: updatedWorker.totalHours,
      totalProjects: updatedWorker.totalProjects,
      totalEarnings: updatedWorker.totalEarnings,
      talentBadge: updatedWorker.talentBadge || Talent_Badge.RISING_TALENT,
    };
  }

  async findById(id: string): Promise<USER | null> {
    return this.prisma.user.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        country: true,
        createdAt: true,
        updatedAt: true,
        identityVerificationStatus: true,
        inquiryId: true,
      },
    });
  }

  async findAll(): Promise<USER[]> {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        country: true,
        createdAt: true,
        updatedAt: true,
        identityVerificationStatus: true,
        inquiryId: true,
      },
    });
  }

  async create(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    country: string;
  }) {
    // Check if user already exists in the tenant
    const existingUser = await this.findByEmail(data.email);
    if (existingUser) {
      throw new ConflictException('User already exists in this tenant');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    return this.prisma.user.create({
      data: {
        ...data,
        password: hashedPassword,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        country: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async update(
    id: string,
    data: {
      email?: string;
      name?: string;
      password?: string;
      roles?: Role[];
    }
  ) {
    // Check if user exists in the tenant
    const existingUser = await this.findById(id);
    if (!existingUser) {
      throw new NotFoundException('User not found in this tenant');
    }

    // If updating password, hash it
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }

    return this.prisma.user.update({
      where: {
        id,
      },
      data,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        country: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async findAllRequesters(options: {
    search?: string;
  }): Promise<{ requesters: RequestersResponseDto[]; total: number }> {
    let whereClause: Prisma.RequesterWhereInput = {};

    if (options.search) {
      whereClause = {
        AND: [
          // Ensure the requester has an associated user
          { userId: { not: null } },
          {
            OR: [
              // Search in requester table fields
              {
                companyName: { contains: options.search, mode: 'insensitive' },
              },
              {
                companyWebsite: {
                  contains: options.search,
                  mode: 'insensitive',
                },
              },
              // Search in user table fields through the relation
              {
                user: {
                  OR: [
                    {
                      email: { contains: options.search, mode: 'insensitive' },
                    },
                    {
                      firstName: {
                        contains: options.search,
                        mode: 'insensitive',
                      },
                    },
                    {
                      lastName: {
                        contains: options.search,
                        mode: 'insensitive',
                      },
                    },
                    {
                      country: {
                        contains: options.search,
                        mode: 'insensitive',
                      },
                    },
                  ],
                },
              },
            ],
          },
        ],
      };
    } else {
      // If no search, just ensure the requester has an associated user
      whereClause = {
        userId: { not: null },
      };
    }

    // Get total count
    const total = await this.prisma.requester.count({
      where: whereClause,
    });

    const requesters = await this.prisma.requester.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
            country: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    });

    // Transform the result to match the expected DTO format
    const requestersData = requesters
      .filter((requester) => requester.user !== null)
      .map((requester) => ({
        id: requester.user!.id,
        email: requester.user!.email,
        firstName: requester.user!.firstName,
        lastName: requester.user!.lastName,
        role: requester.user!.role,
        country: requester.user!.country,
        createdAt: requester.user!.createdAt,
        updatedAt: requester.user!.updatedAt,
        companyName: requester.companyName || undefined,
        companyWebsite: requester.companyWebsite || undefined,
        companySize: requester.companySize || undefined,
        paymentIsVerified: requester.paymentIsVerified,
        paymentMethod: requester.paymentMethod || undefined,
      }));

    return {
      requesters: requestersData,
      total,
    };
  }

  async findRequesterById(id: string): Promise<RequestersResponseDto | null> {
    const requester = await this.prisma.requester.findFirst({
      where: {
        userId: id,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
            country: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    });

    if (!requester || !requester.user) {
      return null;
    }

    return {
      id: requester.user.id,
      email: requester.user.email,
      firstName: requester.user.firstName,
      lastName: requester.user.lastName,
      role: requester.user.role,
      country: requester.user.country,
      createdAt: requester.user.createdAt,
      updatedAt: requester.user.updatedAt,
      // Include requester-specific information
      companyName: requester.companyName || undefined,
      companyWebsite: requester.companyWebsite || undefined,
      companySize: requester.companySize || undefined,
      paymentIsVerified: requester.paymentIsVerified,
      paymentMethod: requester.paymentMethod || undefined,
    };
  }

  async findAllWorkers(options: {
    search?: string;
  }): Promise<{ workers: WorkersResponseDto[]; total: number }> {
    let whereClause: Prisma.WorkerWhereInput = {};

    if (options.search && options.search.trim()) {
      const searchTerm = options.search.trim();
      whereClause = {
        AND: [
          // Ensure the worker has an associated user
          { userId: { not: null } },
          {
            user: {
              OR: [
                {
                  firstName: {
                    contains: searchTerm,
                    mode: 'insensitive',
                  },
                },
                {
                  lastName: {
                    contains: searchTerm,
                    mode: 'insensitive',
                  },
                },
                {
                  email: {
                    contains: searchTerm,
                    mode: 'insensitive',
                  },
                },
              ],
            },
          },
        ],
      };
    } else {
      // If no search, just ensure the worker has an associated user
      whereClause = {
        userId: { not: null },
      };
    }

    // Get total count
    const total = await this.prisma.worker.count({
      where: whereClause,
    });

    const workers = await this.prisma.worker.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
            country: true,
            createdAt: true,
            updatedAt: true,
          },
        },
        languages: {
          select: {
            name: true,
            level: true,
            workerId: true,
          },
        },
      },
    });

    // Debug logging
    if (options.search) {
      console.log(`Searching for workers with term: "${options.search}"`);
      console.log(`Found ${total} workers matching the search criteria`);
    }

    // Transform the result to match the expected DTO format
    const workersData = workers
      .filter((worker) => worker.user !== null)
      .map((worker) => ({
        id: worker.user!.id,
        email: worker.user!.email,
        firstName: worker.user!.firstName,
        lastName: worker.user!.lastName,
        role: worker.user!.role,
        country: worker.user!.country,
        createdAt: worker.user!.createdAt,
        updatedAt: worker.user!.updatedAt,
        city: worker.city,
        state: worker.state,
        zipCode: worker.zipCode,
        pictureUrl: worker.pictureUrl || '',
        title: worker.title,
        overview: worker.overview,
        skills: worker.skills || [],
        hourlyRate: worker.hourlyRate || 0,
        category: worker.category || [],
        speciality: worker.speciality || [],
        streetAddress: worker.streetAddress,
        totalHours: worker.totalHours,
        totalProjects: worker.totalProjects,
        totalEarnings: worker.totalEarnings,
        talentBadge: worker.talentBadge || Talent_Badge.RISING_TALENT,
        languages: worker.languages || [],
      }));

    return {
      workers: workersData,
      total,
    };
  }

  async delete(id: string) {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException('User not found in this tenant');
    }

    await this.prisma.user.delete({
      where: {
        id,
      },
    });

    return { success: true };
  }

  async createRequester(
    data: CreateRequesterRequestDto
  ): Promise<CreateRequesterResponseDto> {
    // Check if user already exists
    const existingUser = await this.findByEmail(data.email);
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Create user with requester profile in a transaction
    return this.prisma.$transaction(async (prisma) => {
      const user = await prisma.user.create({
        data: {
          email: data.email,
          password: hashedPassword,
          firstName: data.firstName,
          lastName: data.lastName,
          country: data.country,
          role: Role.REQUESTER,
          identityVerificationStatus: 'pending',
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          country: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      const requester = await prisma.requester.create({
        data: {
          userId: user.id,
          companyName: data.companyName,
          companyWebsite: data.companyWebsite,
          companySize: data.companySize,
        },
      });

      return {
        ...user,
        requester,
      };
    });
  }

  async updateRequester(
    id: string,
    data: UpdateRequesterRequestDto
  ): Promise<UpdateRequesterResponseDto> {
    // Check if user exists and is a requester
    const existingUser = await this.prisma.user.findUnique({
      where: { id },
      include: {
        requester: true,
      },
    });

    if (!existingUser) {
      throw new NotFoundException('User not found');
    }

    if (existingUser.role !== Role.REQUESTER) {
      throw new BadRequestException('User is not a requester');
    }

    if (!existingUser.requester) {
      throw new NotFoundException('Requester profile not found');
    }

    // Update only requester profile
    const updatedRequester = await this.prisma.requester.update({
      where: { id: existingUser.requester.id },
      data: {
        companyName: data.companyName,
        companyWebsite: data.companyWebsite,
        companySize: data.companySize,
      },
    });

    return {
      id: updatedRequester.id,
      companyName: updatedRequester.companyName || undefined,
      companyWebsite: updatedRequester.companyWebsite || undefined,
      companySize: updatedRequester.companySize || undefined,
    };
  }

  async createWorker(
    data: CreateWorkerRequestDto
  ): Promise<CreateWorkerResponseDto> {
    // Check if user already exists
    const existingUser = await this.findByEmail(data.email);
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Create user with worker profile in a transaction
    return this.prisma.$transaction(async (prisma) => {
      const user = await prisma.user.create({
        data: {
          email: data.email,
          password: hashedPassword,
          firstName: data.firstName,
          lastName: data.lastName,
          country: data.country,
          role: Role.WORKER,
          identityVerificationStatus: 'pending',
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          country: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      const worker = await prisma.worker.create({
        data: {
          userId: user.id,
          title: data.title,
          overview: data.overview,
          skills: data.skills || [],
          category: data.category || [],
          speciality: data.speciality || [],
          country: data.country,
          streetAddress: data.streetAddress,
          city: data.city,
          state: data.state,
          zipCode: data.zipCode,
          pictureUrl: data.pictureUrl,
        },
      });

      return {
        ...user,
        worker,
      };
    });
  }

  async findWorkersNotInvitedByRequester(
    requesterUserId: string,
    options?: { search?: string }
  ): Promise<{ workers: WorkersResponseDto[]; total: number }> {
    // First, find the requester by user ID
    const requester = await this.prisma.requester.findFirst({
      where: { userId: requesterUserId },
    });

    if (!requester) {
      throw new ForbiddenException('User is not a requester');
    }

    let whereClause: Prisma.WorkerWhereInput = {
      // Ensure the worker has an associated user
      userId: { not: null },
      // Exclude workers who have been invited by this requester
      appliedProposals: {
        none: {
          requesterId: requester.id,
          status: ProposalStatus.INVITED,
        },
      },
    };

    if (options?.search && options.search.trim()) {
      const searchTerm = options.search.trim();
      whereClause = {
        ...whereClause,
        user: {
          OR: [
            {
              firstName: {
                contains: searchTerm,
                mode: 'insensitive',
              },
            },
            {
              lastName: {
                contains: searchTerm,
                mode: 'insensitive',
              },
            },
            {
              email: {
                contains: searchTerm,
                mode: 'insensitive',
              },
            },
          ],
        },
      };
    }

    // Get total count
    const total = await this.prisma.worker.count({
      where: whereClause,
    });

    const workers = await this.prisma.worker.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
            country: true,
            createdAt: true,
            updatedAt: true,
          },
        },
        languages: {
          select: {
            name: true,
            level: true,
            workerId: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Transform the result to match the expected DTO format
    const workersData = workers
      .filter((worker) => worker.user !== null)
      .map((worker) => ({
        id: worker.user!.id,
        email: worker.user!.email,
        firstName: worker.user!.firstName,
        lastName: worker.user!.lastName,
        role: worker.user!.role,
        country: worker.user!.country,
        createdAt: worker.user!.createdAt,
        updatedAt: worker.user!.updatedAt,
        city: worker.city,
        state: worker.state,
        zipCode: worker.zipCode,
        pictureUrl: worker.pictureUrl || '',
        title: worker.title,
        overview: worker.overview,
        skills: worker.skills || [],
        hourlyRate: worker.hourlyRate || 0,
        category: worker.category || [],
        speciality: worker.speciality || [],
        streetAddress: worker.streetAddress,
        totalHours: worker.totalHours,
        totalProjects: worker.totalProjects,
        totalEarnings: worker.totalEarnings,
        talentBadge: worker.talentBadge || Talent_Badge.RISING_TALENT,
        languages: worker.languages || [],
      }));

    return {
      workers: workersData,
      total,
    };
  }

  async getHiredHistory(
    requesterUserId: string,
    options: {
      page: number;
      limit: number;
      status?: string;
      workerName?: string;
    }
  ): Promise<{
    contracts: ContractResponseDto[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    // First, find the requester by user ID
    const requester = await this.prisma.requester.findFirst({
      where: { userId: requesterUserId },
    });

    if (!requester) {
      throw new ForbiddenException('User is not a requester');
    }

    const whereClause: Prisma.ContractWhereInput = {
      requesterId: requester.id,
      isActive: true,
    };

    // Add status filter if provided
    if (options.status) {
      whereClause.status = options.status as ContractStatus;
    }

    // Add worker name search if provided
    if (options.workerName) {
      whereClause.worker = {
        user: {
          OR: [
            {
              firstName: {
                contains: options.workerName,
                mode: 'insensitive',
              },
            },
            {
              lastName: {
                contains: options.workerName,
                mode: 'insensitive',
              },
            },
          ],
        },
      };
    }

    // Get total count
    const total = await this.prisma.contract.count({
      where: whereClause,
    });

    // Calculate pagination - ensure limit is a number
    const limit = Number(options.limit);
    const skip = (options.page - 1) * limit;
    const totalPages = Math.ceil(total / limit);

    // Get contracts with related data
    const contracts = await this.prisma.contract.findMany({
      where: whereClause,
      include: {
        worker: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                country: true,
              },
            },
          },
        },
        project: {
          select: {
            id: true,
            title: true,
            description: true,
            requiredSkills: true,
            budgetType: true,
            budget: true,
            hourlyFrom: true,
            hourlyTo: true,
          },
        },
        payments: {
          select: {
            id: true,
            amount: true,
            status: true,
            paymentDate: true,
            currency: true,
          },
        },
        milestones: {
          select: {
            id: true,
            title: true,
            status: true,
            amount: true,
            dueDate: true,
            submittedAt: true,
            approvedAt: true,
          },
        },
      },
      orderBy: {
        startDate: 'desc',
      },
      skip,
      take: limit,
    });

    // Transform the data for the response
    const contractsData = contracts.map((contract) => ({
      id: contract.id,
      title: contract.title,
      description: contract.description,
      status: contract.status,
      contractType: contract.contractType,
      startDate: contract.startDate,
      endDate: contract.endDate,
      expectedEndDate: contract.expectedEndDate,
      totalBudget: contract.totalBudget,
      totalHours: contract.totalHours,
      hourlyRate: contract.hourlyRate,
      totalPaid: contract.totalPaid,
      totalBilled: contract.totalBilled,
      isOnTime: contract.isOnTime,
      isOnBudget: contract.isOnBudget,
      qualityRating: contract.qualityRating,
      communicationRating: contract.communicationRating,
      overallRating: contract.overallRating,
      worker: {
        id: contract.worker?.user?.id,
        firstName: contract.worker?.user?.firstName,
        lastName: contract.worker?.user?.lastName,
        email: contract.worker?.user?.email,
        country: contract.worker?.user?.country,
        title: contract.worker?.title,
        pictureUrl: contract.worker?.pictureUrl,
        rating: contract.worker.rating,
        hourlyRate: contract.worker.hourlyRate,
      },
      project: {
        id: contract.project.id,
        title: contract.project.title,
        description: contract.project.description,
        requiredSkills: contract.project.requiredSkills,
        budgetType: contract.project.budgetType,
        budget: contract.project.budget,
        hourlyFrom: contract.project.hourlyFrom,
        hourlyTo: contract.project.hourlyTo,
      },
      payments: contract.payments.map((payment) => ({
        id: payment.id,
        amount: payment.amount,
        status: payment.status,
        paymentDate: payment.paymentDate,
        currency: payment.currency,
      })),
      milestones: contract.milestones.map((milestone) => ({
        id: milestone.id,
        title: milestone.title,
        status: milestone.status,
        amount: milestone.amount,
        dueDate: milestone.dueDate,
        submittedAt: milestone.submittedAt,
        approvedAt: milestone.approvedAt,
      })),
    }));

    return {
      contracts: contractsData as ContractResponseDto[],
      total,
      page: options.page,
      limit: options.limit,
      totalPages,
    };
  }
}
