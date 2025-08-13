import { IsOptional, IsString } from 'class-validator';
import { ProposalStatus } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateApplicationStatusDto {
  @ApiProperty({
    example: ProposalStatus.ACCEPTED,
    enum: ProposalStatus,
    description: 'The status to update the application to',
  })
  status: ProposalStatus;

  @IsOptional()
  @IsString()
  message?: string; // Optional message when rejecting or accepting
}
