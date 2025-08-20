import { ApiProperty } from '@nestjs/swagger';
import { Role, PaymentMethod } from '@prisma/client';

export class RequestersResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  firstName: string;

  @ApiProperty()
  lastName: string;

  @ApiProperty({ enum: Role })
  role: Role;

  @ApiProperty()
  country: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  // Requester-specific fields
  @ApiProperty({ required: false })
  companyName?: string;

  @ApiProperty({ required: false })
  companyWebsite?: string;

  @ApiProperty({ required: false })
  companySize?: number;

  @ApiProperty({ required: false })
  paymentIsVerified?: boolean;

  @ApiProperty({ enum: PaymentMethod, required: false })
  paymentMethod?: PaymentMethod;
}

export class UpdateRequesterRequestDto {
  @ApiProperty({ required: false })
  companyName?: string;

  @ApiProperty({ required: false })
  companyWebsite?: string;

  @ApiProperty({ required: false })
  companySize?: number;
}

export class UpdateRequesterResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  companyName?: string;

  @ApiProperty()
  companyWebsite?: string;

  @ApiProperty()
  companySize?: number;
}
