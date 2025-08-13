import { ApiProperty } from '@nestjs/swagger';
import { Role, Requester } from '@prisma/client';

export class CreateRequesterResponseDto {
  @ApiProperty({ description: 'The user ID' })
  id: string;

  @ApiProperty({ description: 'The email address' })
  email: string;

  @ApiProperty({ description: 'The first name' })
  firstName: string;

  @ApiProperty({ description: 'The last name' })
  lastName: string;

  @ApiProperty({ description: 'The user role', enum: Role })
  role: Role;

  @ApiProperty({ description: 'The country' })
  country: string;

  @ApiProperty({ description: 'The creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'The last update timestamp' })
  updatedAt: Date;

  @ApiProperty({ description: 'The requester profile data' })
  requester: Requester;
}
