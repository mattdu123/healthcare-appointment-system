import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber } from 'class-validator';
import { IsArray } from 'class-validator';

export class ViewProposalResponseDto {
  @ApiProperty({
    description: 'The first name of the proposal',
    example: 'John',
  })
  @IsString()
  firstName: string;

  @ApiProperty({
    description: 'The last name of the proposal',
    example: 'Doe',
  })
  @IsString()
  lastName: string;

  @ApiProperty({
    description: 'The country of the proposal',
    example: 'United States',
  })
  @IsString()
  country: string;

  @ApiProperty({
    description: 'The title of the proposal',
    example: 'Software Engineer',
  })
  @IsString()
  title: string;

  @ApiProperty({
    description: 'The completed jobs of the proposal',
    example: 10,
  })
  @IsNumber()
  completedJobs: number;

  @ApiProperty({
    description: 'The total hours of the proposal',
    example: 100,
  })
  @IsNumber()
  totalHours: number;

  @ApiProperty({
    description: 'The skills of the proposal',
    example: ['JavaScript', 'React', 'Node.js'],
  })
  @IsArray()
  skills: string[];

  @ApiProperty({
    description: 'The hourly rate of the proposal',
    example: 100,
  })
  @IsNumber()
  hourlyRate: number;

  @ApiProperty({
    description: 'The proposal of the proposal',
    example:
      'I am a software engineer with 10 years of experience in JavaScript, React, and Node.js',
  })
  @IsString()
  proposal: string;

  @ApiProperty({
    description: 'The user ID of the freelancer who submitted the proposal',
    example: 'user-123',
  })
  @IsString()
  userId: string;

  @ApiProperty({
    description: 'The project ID of the proposal',
    example: 'project-123',
  })
  @IsString()
  projectId: string;

  @ApiProperty({
    description: 'The project name of the proposal',
    example: 'Project 1',
  })
  @IsString()
  projectName: string;
}
