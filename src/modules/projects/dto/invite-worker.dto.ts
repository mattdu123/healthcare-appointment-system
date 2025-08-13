import {
  IsString,
  IsOptional,
  IsNumber,
  Min,
  MaxLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class InviteWorkerDto {
  @ApiProperty({
    example: '123',
    type: String,
    description: 'The ID of the worker to invite',
  })
  @IsString()
  workerUserId: string;

  @ApiProperty({
    example: 'Hello, we would like to invite you to work on our project.',
    type: String,
    description: 'The message to send to the workers',
  })
  @IsString()
  @MaxLength(1000)
  message: string;

  @ApiProperty({
    type: Number,
    description: 'The proposed rate for the workers',
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  proposedRate?: number;
}
