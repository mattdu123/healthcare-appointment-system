import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Response } from 'express';
import { ConfigService } from '@nestjs/config';

jest.mock('bcrypt');

describe('AuthService', () => {
  let service: AuthService;
  const mockResponse = {
    cookie: jest.fn(),
  } as unknown as Response;

  const mockUsersService = {
    findByEmail: jest.fn(),
    getUserTenants: jest.fn(),
    validateUserTenantAccess: jest.fn(),
    findByEmailAndTenant: jest.fn(),
    findByIdAndTenant: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
    verify: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    // Setup default config values
    mockConfigService.get.mockImplementation((key: string) => {
      const config = {
        'auth.refreshSecret': 'test-refresh-secret',
        'auth.refreshExpiresIn': '1d',
        'auth.secret': 'test-secret',
      };
      return config[key];
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('validateUser', () => {
    const mockEmail = 'test@example.com';
    const mockPassword = 'password123';
    const mockHashedPassword = 'hashedPassword';

    it('should return user without password if credentials are valid', async () => {
      const mockUser = {
        id: 1,
        email: mockEmail,
        password: mockHashedPassword,
        name: 'Test User',
      };

      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await service.validateUser(mockEmail, mockPassword);

      expect(result).toEqual({
        id: 1,
        email: mockEmail,
        name: 'Test User',
      });
      expect(bcrypt.compare).toHaveBeenCalledWith(
        mockPassword,
        mockHashedPassword,
      );
    });

    it('should return null if user not found', async () => {
      mockUsersService.findByEmail.mockResolvedValue(null);

      const result = await service.validateUser(mockEmail, mockPassword);

      expect(result).toBeNull();
    });

    it('should return null if password is invalid', async () => {
      const mockUser = {
        email: mockEmail,
        password: mockHashedPassword,
      };

      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      const result = await service.validateUser(mockEmail, mockPassword);

      expect(result).toBeNull();
    });
  });

  describe('generateLoginToken', () => {
    it('should generate a JWT token', () => {
      const mockEmail = 'test@example.com';
      const mockToken = 'generated-token';

      mockJwtService.sign.mockReturnValue(mockToken);

      const result = service.generateLoginToken(mockEmail);
      expect(result).toBe(mockToken);
      expect(mockJwtService.sign).toHaveBeenCalledWith({ email: mockEmail });
    });
  });

  describe('verifyLoginToken', () => {
    const mockToken = 'valid-token';
    const mockEmail = 'test@example.com';

    it('should return email if token is valid', () => {
      mockJwtService.verify.mockReturnValue({ email: mockEmail });

      const result = service.verifyLoginToken(mockToken);

      expect(result).toEqual({ email: mockEmail });
      expect(mockJwtService.verify).toHaveBeenCalledWith(mockToken);
    });

    it('should return null if token verification fails', () => {
      mockJwtService.verify.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      const result = service.verifyLoginToken(mockToken);

      expect(result).toBeNull();
    });
  });

  describe('generateTokens', () => {
    it('should generate both access and refresh tokens', () => {
      const mockPayload = {
        sub: 1,
        email: 'test@example.com',
        roles: ['USER'],
        tenantId: 1,
      };
      const mockAccessToken = 'access-token';
      const mockRefreshToken = 'refresh-token';

      mockJwtService.sign
        .mockReturnValueOnce(mockAccessToken)
        .mockReturnValueOnce(mockRefreshToken);

      const result = service.generateTokens(mockPayload);

      expect(result).toEqual({
        accessToken: mockAccessToken,
        refreshToken: mockRefreshToken,
      });
      expect(mockJwtService.sign).toHaveBeenCalledTimes(2);
      expect(mockJwtService.sign).toHaveBeenCalledWith(mockPayload);
      expect(mockJwtService.sign).toHaveBeenCalledWith(mockPayload, {
        secret: 'test-refresh-secret',
        expiresIn: '1d',
      });
    });
  });

  describe('refreshAccessToken', () => {
    const mockRefreshToken = 'valid-refresh-token';
    const mockDecodedToken = {
      sub: 1,
      email: 'test@example.com',
      roles: ['USER'],
      tenantId: 1,
    };

    it('should refresh access token successfully', async () => {
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        roles: ['USER'],
        tenantId: 1,
      };
      const mockNewAccessToken = 'new-access-token';
      const mockNewRefreshToken = 'new-refresh-token';

      mockJwtService.verify.mockResolvedValue(mockDecodedToken);
      mockUsersService.findByIdAndTenant.mockResolvedValue(mockUser);
      mockJwtService.sign
        .mockReturnValueOnce(mockNewAccessToken)
        .mockReturnValueOnce(mockNewRefreshToken);

      const result = await service.refreshAccessToken(
        mockRefreshToken,
        mockResponse,
      );

      expect(result).toEqual({
        access_token: mockNewAccessToken,
      });
      expect(mockResponse.cookie).toHaveBeenCalledWith(
        'refresh_token',
        mockNewRefreshToken,
        expect.any(Object),
      );
      expect(mockJwtService.verify).toHaveBeenCalledWith(mockRefreshToken, {
        secret: 'test-refresh-secret',
      });
    });

    it('should throw UnauthorizedException when user not found', async () => {
      mockJwtService.verify.mockResolvedValue(mockDecodedToken);
      mockUsersService.findByIdAndTenant.mockResolvedValue(null);

      await expect(
        service.refreshAccessToken(mockRefreshToken, mockResponse),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException for invalid refresh token', async () => {
      mockJwtService.verify.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      await expect(
        service.refreshAccessToken(mockRefreshToken, mockResponse),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('generateTenantSpecificToken', () => {
    const mockEmail = 'test@example.com';
    const mockTenantId = 1;

    it('should generate tenant-specific tokens and set refresh cookie', async () => {
      const mockUser = {
        id: 1,
        email: mockEmail,
        roles: ['ADMIN'],
        tenantId: mockTenantId,
      };

      const mockAccessToken = 'access-token';
      const mockRefreshToken = 'refresh-token';

      mockUsersService.findByEmailAndTenant.mockResolvedValue(mockUser);
      mockJwtService.sign
        .mockReturnValueOnce(mockAccessToken)
        .mockReturnValueOnce(mockRefreshToken);

      const result = await service.generateTenantSpecificToken(
        mockEmail,
        mockTenantId,
        mockResponse,
      );

      expect(result).toEqual({
        access_token: mockAccessToken,
      });
      expect(mockResponse.cookie).toHaveBeenCalledWith(
        'refresh_token',
        mockRefreshToken,
        expect.any(Object),
      );
    });

    it('should throw UnauthorizedException if user not found', async () => {
      mockUsersService.findByEmailAndTenant.mockResolvedValue(null);

      await expect(
        service.generateTenantSpecificToken(
          mockEmail,
          mockTenantId,
          mockResponse,
        ),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});
