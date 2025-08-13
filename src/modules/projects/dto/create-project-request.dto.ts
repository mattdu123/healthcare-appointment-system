import { ApiProperty } from '@nestjs/swagger';
import { BudgetType, LevelType, ScopeType } from '@prisma/client';
import { IsOptional } from 'class-validator';

export class CreateProjectRequestDto {
  @ApiProperty({ example: 'Annotation Tool' })
  title: string;

  @ApiProperty({ example: 'Create an annotation tool for the company' })
  description: string;

  @ApiProperty({ example: ['React', 'Node.js', 'TypeScript'] })
  requiredSkills: string[];

  @ApiProperty({ example: ScopeType.SMALL })
  scope: ScopeType;

  @ApiProperty({ example: LevelType.Entry })
  level: LevelType;

  @ApiProperty({ example: BudgetType.HOURLY })
  budgetType: BudgetType;

  @ApiProperty({ example: 1000 })
  @IsOptional()
  budget: number;

  @ApiProperty({ example: 100 })
  @IsOptional()
  hourlyFrom: number;

  @ApiProperty({ example: 100 })
  @IsOptional()
  hourlyTo: number;

  @ApiProperty({ example: 100 })
  @IsOptional()
  estimatedHours: number;

  @ApiProperty({ example: new Date() })
  @IsOptional()
  deadline: Date;
}
