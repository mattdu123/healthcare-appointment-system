import { Test, TestingModule } from '@nestjs/testing';
import { HttpExceptionFilter } from './http-exception.filter';
import { HttpException, HttpStatus, Logger } from '@nestjs/common';
import { ArgumentsHost } from '@nestjs/common';

describe('HttpExceptionFilter', () => {
  let filter: HttpExceptionFilter;
  let mockResponse: {
    status: jest.Mock;
    json: jest.Mock;
  };
  let mockRequest: {
    method: string;
    url: string;
  };
  let mockArgumentsHost: ArgumentsHost;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [HttpExceptionFilter],
    }).compile();

    filter = module.get<HttpExceptionFilter>(HttpExceptionFilter);

    // Mock response object with json and status methods
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    // Mock request object
    mockRequest = {
      method: 'GET',
      url: '/test',
    };

    // Mock ArgumentsHost
    mockArgumentsHost = {
      switchToHttp: jest.fn().mockReturnValue({
        getResponse: () => mockResponse,
        getRequest: () => mockRequest,
      }),
    } as unknown as ArgumentsHost;

    // Mock Logger to prevent console output during tests
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should handle string exception responses', () => {
    const message = 'Test error message';
    const exception = new HttpException(message, HttpStatus.BAD_REQUEST);

    filter.catch(exception, mockArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
    expect(mockResponse.json).toHaveBeenCalledWith({
      statusCode: HttpStatus.BAD_REQUEST,
      error: 'Bad Request',
      message: message,
      details: undefined,
    });
  });

  it('should handle object exception responses with message', () => {
    const exceptionResponse = {
      message: 'Test error message',
      details: { field: 'test' },
    };
    const exception = new HttpException(
      exceptionResponse,
      HttpStatus.BAD_REQUEST,
    );

    filter.catch(exception, mockArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
    expect(mockResponse.json).toHaveBeenCalledWith({
      statusCode: HttpStatus.BAD_REQUEST,
      error: 'Bad Request',
      message: exceptionResponse.message,
      details: exceptionResponse.details,
    });
  });

  it('should handle array of messages in exception response', () => {
    const exceptionResponse = {
      message: ['Error 1', 'Error 2'],
    };
    const exception = new HttpException(
      exceptionResponse,
      HttpStatus.BAD_REQUEST,
    );

    filter.catch(exception, mockArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
    expect(mockResponse.json).toHaveBeenCalledWith({
      statusCode: HttpStatus.BAD_REQUEST,
      error: 'Bad Request',
      message: 'Error 1', // Should take the first message from the array
      details: undefined,
    });
  });

  it('should handle object exception responses without message', () => {
    const exception = new HttpException({}, HttpStatus.NOT_FOUND);

    filter.catch(exception, mockArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.NOT_FOUND);
    expect(mockResponse.json).toHaveBeenCalledWith({
      statusCode: HttpStatus.NOT_FOUND,
      error: 'Not Found',
      message: exception.message,
      details: undefined,
    });
  });

  it('should log the error with request information', () => {
    const exception = new HttpException('Test error', HttpStatus.BAD_REQUEST);
    const loggerSpy = jest.spyOn(Logger.prototype, 'error');

    filter.catch(exception, mockArgumentsHost);

    expect(loggerSpy).toHaveBeenCalledWith('GET /test 400', exception.stack);
  });

  it('should map HTTP status codes to correct error names', () => {
    const testCases = [
      { status: HttpStatus.BAD_REQUEST, name: 'Bad Request' },
      { status: HttpStatus.UNAUTHORIZED, name: 'Unauthorized' },
      { status: HttpStatus.FORBIDDEN, name: 'Forbidden' },
      { status: HttpStatus.NOT_FOUND, name: 'Not Found' },
      { status: HttpStatus.CONFLICT, name: 'Conflict' },
      { status: HttpStatus.UNPROCESSABLE_ENTITY, name: 'Unprocessable Entity' },
      { status: HttpStatus.TOO_MANY_REQUESTS, name: 'Too Many Requests' },
      {
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        name: 'Internal Server Error',
      },
      { status: 999, name: 'HTTP Error 999' }, // Test default case
    ];

    for (const testCase of testCases) {
      const exception = new HttpException('Test', testCase.status);

      filter.catch(exception, mockArgumentsHost);

      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: testCase.name,
        }),
      );
    }
  });
});
