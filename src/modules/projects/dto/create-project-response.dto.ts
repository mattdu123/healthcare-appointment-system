import { ApiProperty } from '@nestjs/swagger';
import {
  BudgetType,
  LevelType,
  Message,
  Notification,
  AppliedProposal,
  ProjectStatus,
  Requester,
  ScopeType,
} from '@prisma/client';
import { IsOptional } from 'class-validator';

export class CreateProjectResponseDto {
  @ApiProperty({ description: 'The id of the project' })
  id: string;

  @ApiProperty({ description: 'The title of the project' })
  title: string;

  @ApiProperty({ description: 'The required skills of the project' })
  requiredSkills: string[];

  @ApiProperty({ description: 'The scope of the project' })
  scope: ScopeType;

  @ApiProperty({ description: 'The level of the project' })
  level: LevelType;

  @ApiProperty({ description: 'The description of the project' })
  description: string;

  @ApiProperty({ description: 'The budget type of the project' })
  budgetType: BudgetType;

  @ApiProperty({ description: 'The hourly from of the project' })
  @IsOptional()
  hourlyFrom: number | null;

  @ApiProperty({ description: 'The hourly to of the project' })
  @IsOptional()
  hourlyTo: number | null;

  @ApiProperty({ description: 'The budget of the project' })
  @IsOptional()
  budget: number | null;

  @ApiProperty({ description: 'The estimated hours of the project' })
  @IsOptional()
  estimatedHours: number | null;

  @ApiProperty({ description: 'The deadline of the project' })
  deadline: Date;

  @ApiProperty({ description: 'The status of the project' })
  status: ProjectStatus;

  @ApiProperty({ description: 'The requester of the project' })
  requester: Requester;

  @ApiProperty({ description: 'The applied proposals of the project' })
  appliedProposals: AppliedProposal[];

  @ApiProperty({ description: 'The messages of the project' })
  messages: Message[];

  @ApiProperty({ description: 'The notifications of the project' })
  notifications: Notification[];

  @ApiProperty({ description: 'The is active of the project' })
  isActive: boolean;

  @ApiProperty({ description: 'The created at of the project' })
  createdAt: Date;

  @ApiProperty({ description: 'The updated at of the project' })
  updatedAt: Date;
}

export class CreateProjectResponseDtoWithAppliedProposal {
  @ApiProperty({ description: 'The id of the project' })
  id: string;

  @ApiProperty({ description: 'The title of the project' })
  title: string;

  @ApiProperty({ description: 'The required skills of the project' })
  requiredSkills: string[];

  @ApiProperty({ description: 'The scope of the project' })
  scope: ScopeType;

  @ApiProperty({ description: 'The level of the project' })
  level: LevelType;

  @ApiProperty({ description: 'The description of the project' })
  description: string;

  @ApiProperty({ description: 'The budget type of the project' })
  budgetType: BudgetType;

  @ApiProperty({ description: 'The hourly from of the project' })
  @IsOptional()
  hourlyFrom: number | null;

  @ApiProperty({ description: 'The hourly to of the project' })
  @IsOptional()
  hourlyTo: number | null;

  @ApiProperty({ description: 'The budget of the project' })
  @IsOptional()
  budget: number | null;

  @ApiProperty({ description: 'The estimated hours of the project' })
  @IsOptional()
  estimatedHours: number | null;

  @ApiProperty({ description: 'The deadline of the project' })
  deadline: Date;

  @ApiProperty({ description: 'The status of the project' })
  status: ProjectStatus;

  @ApiProperty({ description: 'The requester of the project' })
  requester: Requester;

  @ApiProperty({ description: 'The applied proposals of the project' })
  appliedProposals: AppliedProposal[];

  @ApiProperty({ description: 'The is applied of the project' })
  isApplied: boolean | null;

  @ApiProperty({ description: 'The messages of the project' })
  messages: Message[];

  @ApiProperty({ description: 'The notifications of the project' })
  notifications: Notification[];

  @ApiProperty({ description: 'The is active of the project' })
  isActive: boolean;

  @ApiProperty({ description: 'The created at of the project' })
  createdAt: Date;

  @ApiProperty({ description: 'The updated at of the project' })
  updatedAt: Date;
}

export class ProjectWithApplicationStatusDto extends CreateProjectResponseDto {
  @ApiProperty({
    description: 'Whether the current worker has applied to this project',
  })
  isApplied: boolean;

  @ApiProperty({
    description: "The worker's application details if they have applied",
  })
  workerApplication?: AppliedProposal;
}
