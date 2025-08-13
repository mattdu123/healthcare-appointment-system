import { ProposalStatus } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class AppliedProposalResponseDto {
  @ApiProperty({
    description: 'The ID of the application',
    example: '123',
  })
  id: string;

  @ApiProperty({
    description: 'The ID of the project',
    example: '123',
  })
  projectId: string;

  @ApiProperty({
    description: 'The ID of the requester',
    example: '123',
  })
  requesterId: string;

  @ApiProperty({
    description: 'The ID of the worker',
    example: '123',
  })
  workerId: string;

  @ApiProperty({
    description: 'The status of the application',
    example: 'pending',
  })
  status: ProposalStatus;

  @ApiProperty({
    description: 'The proposal for the project',
    example: 'I am a skilled worker and I am interested in this project.',
  })
  proposal: string;

  @ApiProperty({
    description: 'The proposed hours for the project',
    example: 10,
  })
  proposedHours?: number | null;

  @ApiProperty({
    description: 'The proposed hourly rate for the project',
    example: 10,
  })
  proposedHourlyRate?: number | null;

  @ApiProperty({
    description: 'Whether the proposal was verified at the proposal',
    example: true,
  })
  wasVerifiedAtProposal?: boolean | null;

  @ApiProperty({
    description: 'The date the application was applied',
    example: '2021-01-01',
  })
  appliedAt: Date;

  @ApiProperty({
    description: 'The date the application was responded',
    example: '2021-01-01',
  })
  respondedAt?: Date | null;
}
