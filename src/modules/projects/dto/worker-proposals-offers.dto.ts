import {
  ProposalStatus,
  ProjectStatus,
  BudgetType,
  LevelType,
  ScopeType,
} from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class WorkerProposalDto {
  @ApiProperty({ description: 'The ID of the proposal' })
  id: string;

  @ApiProperty({ description: 'The ID of the project' })
  projectId: string;

  @ApiProperty({ description: 'The title of the project' })
  projectTitle: string;

  @ApiProperty({ description: 'The status of the proposal' })
  status: ProposalStatus;

  @ApiProperty({ description: 'The proposal content' })
  proposal: string;

  @ApiProperty({ description: 'The proposed hours for the project' })
  proposedHours?: number | null;

  @ApiProperty({ description: 'The proposed hourly rate for the project' })
  proposedHourlyRate?: number | null;

  @ApiProperty({ description: 'The proposed budget for the project' })
  proposedBudget?: number | null;

  @ApiProperty({ description: 'The date the proposal was applied' })
  appliedAt: Date;

  @ApiProperty({ description: 'Whether the proposal is boosted' })
  isBoosted: boolean;

  @ApiProperty({ description: 'The boost status message' })
  boostStatus?: string;

  @ApiProperty({ description: 'The project budget type' })
  budgetType: BudgetType;

  @ApiProperty({ description: 'The project level' })
  level: LevelType;

  @ApiProperty({ description: 'The project scope' })
  scope: ScopeType;

  @ApiProperty({ description: 'The project deadline' })
  deadline: Date;

  @ApiProperty({ description: 'The project status' })
  projectStatus: ProjectStatus;

  @ApiProperty({ description: 'The requester information' })
  requester: {
    id: string;
    companyName?: string;
    paymentIsVerified: boolean;
    totalSpent: number;
    totalHires: number;
  };

  @ApiProperty({ description: 'The days ago the proposal was applied' })
  daysAgo: number;

  @ApiProperty({ description: 'Whether the project is available now' })
  isAvailableNow: boolean;
}

export class WorkerOfferDto {
  @ApiProperty({ description: 'The ID of the offer' })
  id: string;

  @ApiProperty({ description: 'The ID of the project' })
  projectId: string;

  @ApiProperty({ description: 'The title of the project' })
  projectTitle: string;

  @ApiProperty({ description: 'The offer amount' })
  offerAmount: number;

  @ApiProperty({ description: 'The offer message' })
  offerMessage: string;

  @ApiProperty({ description: 'The date the offer was sent' })
  offeredAt: Date;

  @ApiProperty({ description: 'The requester information' })
  requester: {
    id: string;
    companyName?: string;
    paymentIsVerified: boolean;
    totalSpent: number;
    totalHires: number;
  };

  @ApiProperty({ description: 'The days ago the offer was sent' })
  daysAgo: number;

  @ApiProperty({ description: 'Whether the offer is available now' })
  isAvailableNow: boolean;
}

export class WorkerProposalsOffersResponseDto {
  @ApiProperty({ description: 'Active proposals', type: [WorkerProposalDto] })
  activeProposals: WorkerProposalDto[];

  @ApiProperty({ description: 'Offers', type: [WorkerOfferDto] })
  offers: WorkerOfferDto[];

  @ApiProperty({ description: 'Interview invitations', type: [WorkerOfferDto] })
  interviewInvitations: WorkerProposalDto[];

  @ApiProperty({
    description: 'Submitted proposals',
    type: [WorkerProposalDto],
  })
  submittedProposals: WorkerProposalDto[];

  @ApiProperty({ description: 'Archived proposals', type: [WorkerProposalDto] })
  archivedProposals: WorkerProposalDto[];
}
