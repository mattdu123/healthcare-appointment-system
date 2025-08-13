import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  IsNotEmpty,
  MinLength,
  MaxLength,
  IsOptional,
  IsUrl,
  IsInt,
  Min,
  Max,
} from 'class-validator';

export class CreateRequesterRequestDto {
  @ApiProperty({
    description: 'Email address of the requester',
    example: 'john.doe@company.com',
  })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  email: string;

  @ApiProperty({
    description: 'Password for the account',
    example: 'SecurePassword123!',
    minLength: 8,
  })
  @IsString({ message: 'Password must be a string' })
  @IsNotEmpty({ message: 'Password is required' })
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  @MaxLength(128, { message: 'Password must not exceed 128 characters' })
  password: string;

  @ApiProperty({
    description: 'First name of the requester',
    example: 'John',
  })
  @IsString({ message: 'First name must be a string' })
  @IsNotEmpty({ message: 'First name is required' })
  @MaxLength(50, { message: 'First name must not exceed 50 characters' })
  firstName: string;

  @ApiProperty({
    description: 'Last name of the requester',
    example: 'Doe',
  })
  @IsString({ message: 'Last name must be a string' })
  @IsNotEmpty({ message: 'Last name is required' })
  @MaxLength(50, { message: 'Last name must not exceed 50 characters' })
  lastName: string;

  @ApiProperty({
    description: 'Country of the requester',
    example: 'United States',
  })
  @IsString({ message: 'Country must be a string' })
  @IsNotEmpty({ message: 'Country is required' })
  @MaxLength(100, { message: 'Country must not exceed 100 characters' })
  country: string;

  @ApiProperty({
    description: 'Company name (optional)',
    example: 'Tech Solutions Inc',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'Company name must be a string' })
  @MaxLength(200, { message: 'Company name must not exceed 200 characters' })
  companyName?: string;

  @ApiProperty({
    description: 'Company website URL (optional)',
    example: 'https://techsolutions.com',
    required: false,
  })
  @IsOptional()
  @IsUrl({}, { message: 'Please provide a valid URL' })
  @MaxLength(500, { message: 'Company website must not exceed 500 characters' })
  companyWebsite?: string;

  @ApiProperty({
    description: 'Company size in number of employees (optional)',
    example: 50,
    required: false,
    minimum: 1,
    maximum: 100000,
  })
  @IsOptional()
  @IsInt({ message: 'Company size must be an integer' })
  @Min(1, { message: 'Company size must be at least 1' })
  @Max(100000, { message: 'Company size must not exceed 100,000' })
  companySize?: number;
}
