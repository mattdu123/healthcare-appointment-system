import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  IsNotEmpty,
  MinLength,
  MaxLength,
  IsOptional,
  IsUrl,
  IsArray,
  IsEnum,
} from 'class-validator';
import { VerificationStatus } from '@prisma/client';

export class CreateWorkerRequestDto {
  @ApiProperty({
    description: 'Email address of the worker',
    example: 'jane.smith@email.com',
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
    description: 'First name of the worker',
    example: 'Jane',
  })
  @IsString({ message: 'First name must be a string' })
  @IsNotEmpty({ message: 'First name is required' })
  @MaxLength(50, { message: 'First name must not exceed 50 characters' })
  firstName: string;

  @ApiProperty({
    description: 'Last name of the worker',
    example: 'Smith',
  })
  @IsString({ message: 'Last name must be a string' })
  @IsNotEmpty({ message: 'Last name is required' })
  @MaxLength(50, { message: 'Last name must not exceed 50 characters' })
  lastName: string;

  @ApiProperty({
    description: 'Country of the worker',
    example: 'United States',
  })
  @IsString({ message: 'Country must be a string' })
  @IsNotEmpty({ message: 'Country is required' })
  @MaxLength(100, { message: 'Country must not exceed 100 characters' })
  country: string;

  @ApiProperty({
    description: 'Professional title or job title',
    example: 'Senior Data Scientist',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'Title must be a string' })
  @MaxLength(100, { message: 'Title must not exceed 100 characters' })
  title?: string;

  @ApiProperty({
    description: 'Professional overview or summary',
    example: 'Experienced data scientist with focus on machine learning and AI',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'Overview must be a string' })
  @MaxLength(1000, { message: 'Overview must not exceed 1000 characters' })
  overview?: string;

  @ApiProperty({
    description: 'Skills possessed by the worker',
    example: ['JavaScript', 'React', 'Node.js', 'Python'],
    required: false,
  })
  @IsOptional()
  @IsArray({ message: 'Skills must be an array' })
  @IsString({ each: true, message: 'Each skill must be a string' })
  skills?: string[];

  @ApiProperty({
    description: 'Professional categories',
    example: ['Web Development', 'Mobile Development'],
    required: false,
  })
  @IsOptional()
  @IsArray({ message: 'Categories must be an array' })
  @IsString({ each: true, message: 'Each category must be a string' })
  category?: string[];

  @ApiProperty({
    description: 'Professional specialties',
    example: ['Frontend Development', 'Backend Development'],
    required: false,
  })
  @IsOptional()
  @IsArray({ message: 'Specialties must be an array' })
  @IsString({ each: true, message: 'Each specialty must be a string' })
  speciality?: string[];

  @ApiProperty({
    description: 'Street address',
    example: '123 Main Street',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'Street address must be a string' })
  @MaxLength(200, { message: 'Street address must not exceed 200 characters' })
  streetAddress?: string;

  @ApiProperty({
    description: 'City',
    example: 'San Francisco',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'City must be a string' })
  @MaxLength(100, { message: 'City must not exceed 100 characters' })
  city?: string;

  @ApiProperty({
    description: 'State or province',
    example: 'CA',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'State must be a string' })
  @MaxLength(100, { message: 'State must not exceed 100 characters' })
  state?: string;

  @ApiProperty({
    description: 'ZIP or postal code',
    example: '94105',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'ZIP code must be a string' })
  @MaxLength(20, { message: 'ZIP code must not exceed 20 characters' })
  zipCode?: string;

  @ApiProperty({
    description: 'Profile picture URL',
    example: 'https://example.com/profile.jpg',
    required: false,
  })
  @IsOptional()
  @IsUrl({}, { message: 'Please provide a valid URL' })
  @MaxLength(500, { message: 'Picture URL must not exceed 500 characters' })
  pictureUrl?: string;

  @ApiProperty({
    description: 'ID verification status',
    example: VerificationStatus.PENDING,
    enum: VerificationStatus,
    required: false,
  })
  @IsOptional()
  @IsEnum(VerificationStatus, { message: 'Invalid verification status' })
  idVerificationStatus?: VerificationStatus;

  @ApiProperty({
    description: 'ID document URL',
    example: 'https://example.com/id-document.pdf',
    required: false,
  })
  @IsOptional()
  @IsUrl({}, { message: 'Please provide a valid URL' })
  @MaxLength(500, { message: 'ID document URL must not exceed 500 characters' })
  idDocumentUrl?: string;

  @ApiProperty({
    description: 'ID rejection reason (if verification was rejected)',
    example: 'Document is not clear enough',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'ID rejection reason must be a string' })
  @MaxLength(500, {
    message: 'ID rejection reason must not exceed 500 characters',
  })
  idRejectionReason?: string;
}
