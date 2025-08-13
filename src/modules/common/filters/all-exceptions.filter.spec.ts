import { Test, TestingModule } from '@nestjs/testing';
import { AllExceptionsFilter } from './all-exceptions.filter';
import { HttpException, HttpStatus, Logger } from '@nestjs/common';
import { ArgumentsHost } from '@nestjs/common';

describe('AllExceptionsFilter', () => {
  let filter: AllExceptionsFilter;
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
      providers: [AllExceptionsFilter],
    }).compile();

    filter = module.get<AllExceptionsFilter>(AllExceptionsFilter);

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

  it('should handle HttpException with correct status code', () => {
    const exception = new HttpException(
      'Test error message',
      HttpStatus.BAD_REQUEST,
    );

    filter.catch(exception, mockArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
    expect(mockResponse.json).toHaveBeenCalledWith({
      statusCode: HttpStatus.BAD_REQUEST,
      error: 'Internal Server Error',
      message: 'Test error message',
    });
  });

  it('should handle Error with 500 status code', () => {
    const exception = new Error('Test error message');

    filter.catch(exception, mockArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
    expect(mockResponse.json).toHaveBeenCalledWith({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal Server Error',
      message: 'Test error message',
    });
  });

  it('should handle string exception with 500 status code', () => {
    const exception = 'String error message';

    filter.catch(exception, mockArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
    expect(mockResponse.json).toHaveBeenCalledWith({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal Server Error',
      message: 'Internal server error',
    });
  });

  it('should handle null/undefined exception with 500 status code', () => {
    const exception = null;

    filter.catch(exception, mockArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
    expect(mockResponse.json).toHaveBeenCalledWith({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal Server Error',
      message: 'Internal server error',
    });
  });

  it('should handle object exception with 500 status code', () => {
    const exception = { custom: 'error object' };

    filter.catch(exception, mockArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
    expect(mockResponse.json).toHaveBeenCalledWith({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal Server Error',
      message: 'Internal server error',
    });
  });

  it('should log the error with request information for HttpException', () => {
    const exception = new HttpException('Test error', HttpStatus.BAD_REQUEST);
    const loggerSpy = jest.spyOn(Logger.prototype, 'error');

    filter.catch(exception, mockArgumentsHost);

    expect(loggerSpy).toHaveBeenCalledWith('GET /test 400', exception.stack);
  });

  it('should log the error with request information for Error', () => {
    const exception = new Error('Test error');
    const loggerSpy = jest.spyOn(Logger.prototype, 'error');

    filter.catch(exception, mockArgumentsHost);

    expect(loggerSpy).toHaveBeenCalledWith('GET /test 500', exception.stack);
  });

  it('should log the error with request information for non-Error objects', () => {
    const exception = 'String error';
    const loggerSpy = jest.spyOn(Logger.prototype, 'error');

    filter.catch(exception, mockArgumentsHost);

    expect(loggerSpy).toHaveBeenCalledWith('GET /test 500', 'String error');
  });

  it('should handle custom HttpException with specific status code', () => {
    class CustomHttpException extends HttpException {
      constructor() {
        super('Custom error', HttpStatus.PAYMENT_REQUIRED);
      }
    }

    const exception = new CustomHttpException();

    filter.catch(exception, mockArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(
      HttpStatus.PAYMENT_REQUIRED,
    );
    expect(mockResponse.json).toHaveBeenCalledWith({
      statusCode: HttpStatus.PAYMENT_REQUIRED,
      error: 'Internal Server Error',
      message: 'Custom error',
    });
  });

  it('should handle custom Error with 500 status code', () => {
    class CustomError extends Error {
      constructor() {
        super('Custom error class');
      }
    }

    const exception = new CustomError();

    filter.catch(exception, mockArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
    expect(mockResponse.json).toHaveBeenCalledWith({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal Server Error',
      message: 'Custom error class',
    });
  });

  it('should handle Error with empty message', () => {
    const exception = new Error();

    filter.catch(exception, mockArgumentsHost);

    expect(mockResponse.status).toHaveBeenCalledWith(
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
    expect(mockResponse.json).toHaveBeenCalledWith({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal Server Error',
      message: '', // Empty string from Error with no message
    });
  });

  it('should handle HttpException with object response', () => {
    const responseObj = { message: 'Object message', someField: 'value' };
    const exception = new HttpException(responseObj, HttpStatus.BAD_REQUEST);

    filter.catch(exception, mockArgumentsHost);

    // The filter doesn't handle complex response objects specially, so it will use toString()
    expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
    expect(mockResponse.json).toHaveBeenCalledWith({
      statusCode: HttpStatus.BAD_REQUEST,
      error: 'Internal Server Error',
      message: exception.message,
    });
  });
});
