import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class TenantDto {
  @ApiProperty({ example: 1, description: 'Tenant ID' })
  id: number;

  @ApiProperty({ example: 'MVP', description: 'Tenant name' })
  name: string;
}

export class UserTenantDto {
  @ApiProperty({ type: TenantDto })
  tenant: TenantDto;

  @ApiProperty({
    enum: Role,
    isArray: true,
    example: [Role.ADMIN, Role.REQUESTER, Role.WORKER],
    description: 'User roles for this tenant',
  })
  roles: Role[];
}

export class LoginResponseDto {
  @ApiProperty({
    type: 'object',
    description: 'The user data',
    properties: {
      id: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
      email: { type: 'string', example: 'test@test.com' },
      firstName: { type: 'string', example: 'John' },
      lastName: { type: 'string', example: 'Doe' },
      country: { type: 'string', example: 'United States' },
      role: { enum: ['ADMIN', 'REQUESTER', 'WORKER'], example: 'REQUESTER' },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
  })
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    country: string;
    role: Role;
    createdAt: Date;
    updatedAt: Date;
  };

  @ApiProperty({
    type: 'object',
    description: 'The session data',
    properties: {
      access_token: {
        type: 'string',
        example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      },
      refresh_token: {
        type: 'string',
        example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      },
      expires_at: { type: 'number', example: 1640995200000 },
    },
  })
  session: {
    access_token: string;
    refresh_token: string;
    expires_at: number;
  };
}

export class SignupUserResponseDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'The user ID',
  })
  id: string;
  @ApiProperty({
    example: 'John',
    description: 'The first name of the user',
  })
  firstName: string;
  @ApiProperty({
    example: 'Doe',
    description: 'The last name of the user',
  })
  lastName: string;
  @ApiProperty({
    example: 'test@test.com',
    description: 'The email of the user',
  })
  email: string;

  @ApiProperty({
    example: 'Japan',
    description: 'The country of the user',
  })
  country: string;

  @ApiProperty({
    enum: Role,
    example: Role.WORKER,
    description: 'The role of the user',
  })
  role: Role;
  @ApiProperty({
    example: '2023-01-01T00:00:00.000Z',
    description: 'The creation date',
  })
  createdAt: Date;
  @ApiProperty({
    example: '2023-01-01T00:00:00.000Z',
    description: 'The last update date',
  })
  updatedAt: Date;
}

export class SessionResponseDto {
  @ApiProperty({
    example: '1234567890',
    description: 'The access token',
  })
  access_token: string;
  @ApiProperty({
    example: 'test@test.com',
    description: 'The refresh token',
  })
  refresh_token: string;
  @ApiProperty({
    example: 1640995200000,
    description: 'The expiration timestamp',
  })
  expires_at: number;
}

export class SignupResponseDto {
  @ApiProperty({
    type: SignupUserResponseDto,
    description: 'The user data',
  })
  user: SignupUserResponseDto;
  @ApiProperty({
    type: SessionResponseDto,
    description: 'The session data',
  })
  session: SessionResponseDto;

  @ApiProperty({
    example: 'User registered successfully',
    description: 'The message',
  })
  message: string;
}
