import { HttpException, HttpStatus } from '@nestjs/common';

export class ResourceNotFoundException extends HttpException {
  constructor(
    resource: string,
    id?: string | number,
    details?: Record<string, unknown>,
  ) {
    const message = id
      ? `${resource} with id ${id} not found`
      : `${resource} not found`;

    super(
      {
        message,
        details,
      },
      HttpStatus.NOT_FOUND,
    );
  }
}

export class BadRequestException extends HttpException {
  constructor(message: string, details?: Record<string, unknown>) {
    super(
      {
        message,
        details,
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class UnauthorizedException extends HttpException {
  constructor(
    message: string = 'Unauthorized',
    details?: Record<string, unknown>,
  ) {
    super(
      {
        message,
        details,
      },
      HttpStatus.UNAUTHORIZED,
    );
  }
}

export class ForbiddenException extends HttpException {
  constructor(
    message: string = 'Forbidden',
    details?: Record<string, unknown>,
  ) {
    super(
      {
        message,
        details,
      },
      HttpStatus.FORBIDDEN,
    );
  }
}

export * from '@nestjs/common';
