import 'reflect-metadata';
import {
  ExecutionContext,
  UnauthorizedException,
  ParamData,
} from '@nestjs/common';
import { CurrentTenant } from './current-tenant.decorator';
import { ROUTE_ARGS_METADATA } from '@nestjs/common/constants';

interface RouteParamMetadata {
  index: number;
  data?: ParamData;
  factory: (data: unknown, ctx: ExecutionContext) => number;
}

// Helper function to get the decorator factory
function getParamDecoratorFactory(
  decorator: typeof CurrentTenant,
): (data: unknown, ctx: ExecutionContext) => number {
  class Test {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    public test(@decorator() value: unknown): void {}
  }

  const args = Reflect.getMetadata(ROUTE_ARGS_METADATA, Test, 'test') as Record<
    string,
    RouteParamMetadata
  >;

  const key = Object.keys(args)[0];
  return args[key].factory;
}

describe('CurrentTenant', () => {
  let mockExecutionContext: ExecutionContext;
  let mockRequest: { headers: Record<string, string> };
  let factory: (data: unknown, ctx: ExecutionContext) => number;

  beforeEach(() => {
    // Reset mock request for each test
    mockRequest = {
      headers: {},
    };

    // Create mock execution context
    mockExecutionContext = {
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: jest.fn().mockReturnValue(mockRequest),
      }),
    } as unknown as ExecutionContext;

    // Get the decorator factory
    factory = getParamDecoratorFactory(CurrentTenant);
  });

  it('should return valid tenant ID when provided in headers', () => {
    mockRequest.headers['x-tenant-id'] = '123';

    const result = factory(undefined, mockExecutionContext);

    expect(result).toBe(123);
    expect(typeof result).toBe('number');
  });

  it('should throw UnauthorizedException when tenant ID is missing', () => {
    expect(() => factory(undefined, mockExecutionContext)).toThrow(
      new UnauthorizedException('Tenant ID is required'),
    );
  });

  it('should throw UnauthorizedException when tenant ID is empty string', () => {
    mockRequest.headers['x-tenant-id'] = '';

    expect(() => factory(undefined, mockExecutionContext)).toThrow(
      new UnauthorizedException('Tenant ID is required'),
    );
  });

  it('should throw UnauthorizedException when tenant ID is not a valid number', () => {
    const invalidValues = ['abc', 'abc123', '123abc', '12.34', 'true', 'null'];

    invalidValues.forEach((value) => {
      mockRequest.headers['x-tenant-id'] = value;
      expect(() => factory(undefined, mockExecutionContext)).toThrow(
        new UnauthorizedException('Invalid Tenant ID format'),
      );
    });
  });

  it('should handle various valid number formats', () => {
    const validValues = [
      { input: '123', expected: 123 },
      { input: '0', expected: 0 },
      { input: '999999', expected: 999999 },
    ];

    validValues.forEach(({ input, expected }) => {
      mockRequest.headers['x-tenant-id'] = input;
      const result = factory(undefined, mockExecutionContext);
      expect(result).toBe(expected);
    });
  });

  it('should properly use the execution context', () => {
    mockRequest.headers['x-tenant-id'] = '123';

    factory(undefined, mockExecutionContext);

    expect(mockExecutionContext.switchToHttp).toHaveBeenCalled();

    expect(mockExecutionContext.switchToHttp().getRequest).toHaveBeenCalled();
  });
});
