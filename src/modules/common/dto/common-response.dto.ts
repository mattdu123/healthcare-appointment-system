import { ApiProperty } from '@nestjs/swagger';

export class BadRequestResponseDto {
  @ApiProperty({ example: 400 })
  statusCode: number;

  @ApiProperty({ example: 'Bad Request' })
  error: string;

  @ApiProperty({ example: 'The request is invalid' })
  message: string;

  @ApiProperty({ example: { field: 'error details' }, required: false })
  details?: Record<string, unknown>;
}

export class UnauthorizedResponseDto {
  @ApiProperty({ example: 401 })
  statusCode: number;

  @ApiProperty({ example: 'Unauthorized' })
  error: string;

  @ApiProperty({ example: 'Unauthorized' })
  message: string;

  @ApiProperty({ example: { field: 'error details' }, required: false })
  details?: Record<string, unknown>;
}

export class InternalServerErrorResponseDto {
  @ApiProperty({ example: 500 })
  statusCode: number;

  @ApiProperty({ example: 'Internal Server Error' })
  error: string;

  @ApiProperty({ example: 'Internal Server Error' })
  message: string;

  @ApiProperty({ example: { field: 'error details' }, required: false })
  details?: Record<string, unknown>;
}

export class NotFoundResponseDto {
  @ApiProperty({ example: 404 })
  statusCode: number;

  @ApiProperty({ example: 'Not Found' })
  error: string;

  @ApiProperty({ example: 'Not Found' })
  message: string;

  @ApiProperty({ example: { field: 'error details' }, required: false })
  details?: Record<string, unknown>;
}
