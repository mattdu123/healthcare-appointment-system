import { ApiProperty } from '@nestjs/swagger';
import {
  AvailableLanguage,
  LanguageLevel,
  Role,
  Talent_Badge,
  VerificationStatus,
} from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsOptional,
  IsString,
  IsArray,
  IsNumber,
  IsUrl,
  IsEnum,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export class LanguageResponseDto {
  @ApiProperty({
    description: 'Language',
    example: 'ENGLISH',
    enum: AvailableLanguage,
  })
  name: AvailableLanguage;

  @ApiProperty({
    description: 'Language level',
    example: 'FLUENT',
    enum: LanguageLevel,
  })
  level: LanguageLevel;
}

export class WorkersResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ example: 'john.doe@example.com' })
  email: string;

  @ApiProperty({ example: 'John' })
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  lastName: string;

  @ApiProperty({ enum: Role })
  role: Role;

  @ApiProperty({ example: 'United States' })
  country: string;

  @ApiProperty({ example: 'New York' })
  city: string;

  @ApiProperty({ example: 'NY' })
  state: string;

  @ApiProperty({ example: '10001' })
  @ApiProperty()
  zipCode: string;

  @ApiProperty({ example: 'https://via.placeholder.com/150' })
  pictureUrl: string;

  @ApiProperty({ example: 'Software Engineer' })
  title: string;

  @ApiProperty({
    example:
      'I am a software engineer with 10 years of experience in the industry.',
  })
  overview: string;

  @ApiProperty({
    example: ['Web Development', 'Mobile Development', 'Data Analysis'],
  })
  skills: string[];

  @ApiProperty({
    example: ['Web Development', 'Mobile Development', 'Data Analysis'],
  })
  category: string[];

  @ApiProperty({ example: ['React', 'Node.js', 'TypeScript'] })
  speciality: string[];

  @ApiProperty({ example: '10001' })
  streetAddress: string;

  @ApiProperty({ example: 100 })
  totalHours: number;

  @ApiProperty({ example: 10 })
  totalProjects: number;

  @ApiProperty({ example: 1000 })
  totalEarnings: number;

  @ApiProperty({ example: 100 })
  hourlyRate: number;

  @ApiProperty({ enum: Talent_Badge })
  talentBadge: Talent_Badge;

  @ApiProperty({ example: '2021-01-01T00:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2021-01-01T00:00:00.000Z' })
  updatedAt: Date;

  @ApiProperty({ type: [LanguageResponseDto] })
  languages: LanguageResponseDto[];
}

export class UpdateWorkerRequestDto {
  @ApiProperty({
    description: 'Professional title or job title',
    example: 'Senior Data Scientist',
  })
  @IsString({ message: 'Title must be a string' })
  @MaxLength(100, { message: 'Title must not exceed 100 characters' })
  title: string;

  @ApiProperty({
    description: 'Professional overview or summary',
    example: 'Experienced data scientist with focus on machine learning and AI',
  })
  @IsString({ message: 'Overview must be a string' })
  @MaxLength(1000, { message: 'Overview must not exceed 1000 characters' })
  overview: string;

  @ApiProperty({
    description: 'Skills possessed by the worker',
    example: ['JavaScript', 'React', 'Node.js', 'Python'],
  })
  @IsArray({ message: 'Skills must be an array' })
  @IsString({ each: true, message: 'Each skill must be a string' })
  skills: string[];

  @ApiProperty({
    description: 'Professional categories',
    example: ['Web Development', 'Mobile Development'],
  })
  @IsArray({ message: 'Categories must be an array' })
  @IsString({ each: true, message: 'Each category must be a string' })
  category: string[];

  @ApiProperty({
    description: 'Professional specialties',
    example: ['Frontend Development', 'Backend Development'],
  })
  @IsArray({ message: 'Specialties must be an array' })
  @IsString({ each: true, message: 'Each specialty must be a string' })
  speciality: string[];

  @ApiProperty({
    description: 'Country',
    example: 'United States',
  })
  @IsString({ message: 'Country must be a string' })
  @MaxLength(100, { message: 'Country must not exceed 100 characters' })
  country: string;

  @ApiProperty({
    description: 'Street address',
    example: '123 Main Street',
  })
  @IsString({ message: 'Street address must be a string' })
  @MaxLength(200, { message: 'Street address must not exceed 200 characters' })
  streetAddress: string;

  @ApiProperty({
    description: 'City',
    example: 'San Francisco',
  })
  @IsString({ message: 'City must be a string' })
  @MaxLength(100, { message: 'City must not exceed 100 characters' })
  city: string;

  @ApiProperty({
    description: 'State or province',
    example: 'CA',
  })
  @IsOptional()
  @IsString({ message: 'State must be a string' })
  @MaxLength(100, { message: 'State must not exceed 100 characters' })
  state: string;

  @ApiProperty({
    description: 'ZIP or postal code',
    example: '94105',
  })
  @IsString({ message: 'ZIP code must be a string' })
  @MaxLength(20, { message: 'ZIP code must not exceed 20 characters' })
  zipCode: string;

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
    description: 'Hourly rate in dollars',
    example: 75,
    required: false,
  })
  @IsOptional()
  @IsNumber({}, { message: 'Hourly rate must be a number' })
  @Min(0, { message: 'Hourly rate must be non-negative' })
  hourlyRate?: number;

  @ApiProperty({
    description: 'Languages',
    example: ['English', 'Spanish'],
  })
  @IsArray({ message: 'Languages must be an array' })
  @ValidateNested({ each: true })
  @Type(() => LanguageDto)
  languages: LanguageDto[];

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

  @ApiProperty({
    description: 'Talent badge',
    enum: Talent_Badge,
    required: false,
  })
  @IsOptional()
  @IsEnum(Talent_Badge, { message: 'Invalid talent badge' })
  talentBadge?: Talent_Badge;
}

export class LanguageDto {
  @ApiProperty({
    description: 'Language',
    example: 'ENGLISH',
    enum: AvailableLanguage,
  })
  @IsEnum(AvailableLanguage, { message: 'Invalid language' })
  name: AvailableLanguage;

  @ApiProperty({
    description: 'Language level',
    example: 'FLUENT',
    enum: LanguageLevel,
  })
  @IsEnum(LanguageLevel, { message: 'Invalid language level' })
  level: LanguageLevel;
}
