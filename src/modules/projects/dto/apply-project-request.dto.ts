import {
  IsString,
  IsOptional,
  IsNumber,
  Min,
  MaxLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ApplyProjectRequestDto {
  @IsString()
  @ApiProperty({
    description: 'The proposal for the project',
    example: 'I am a skilled worker and I am interested in this project.',
  })
  @MaxLength(2000)
  proposal: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @ApiProperty({
    description: 'The proposed hourly rate for the project',
    example: 10,
  })
  proposedHourlyRate?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @ApiProperty({
    description: 'The proposed budget for the project',
    example: 1000,
  })
  proposedBudget?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @ApiProperty({
    description: 'The proposed hours for the project',
    example: 10,
  })
  proposedHours?: number;
}
