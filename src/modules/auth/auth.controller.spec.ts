import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UnauthorizedException } from '@nestjs/common';
import { Role } from '@prisma/client';
import { Response, Request } from 'express';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  const mockResponse = {
    cookie: jest.fn().mockReturnThis(),
  } as unknown as Response;

  const mockAuthService = {
    validateUser: jest.fn(),
    generateLoginToken: jest.fn(),
    getUserTenants: jest.fn(),
    verifyLoginToken: jest.fn(),
    validateUserTenantAccess: jest.fn(),
    generateTenantSpecificToken: jest.fn(),
    refreshAccessToken: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('login', () => {
    const loginDto = {
      email: 'test@example.com',
      password: 'password123',
    };

    it('should return user data and token on successful login', async () => {
      const mockUser = { email: loginDto.email };
      const mockToken = 'mock-token';
      const mockTenants = [
        {
          tenant: {
            id: 1,
            name: 'Tenant 1',
          },
          roles: [Role.COMPANY_ADMIN, Role.ANNOTATOR],
        },
        {
          tenant: {
            id: 2,
            name: 'Tenant 2',
          },
          roles: [Role.SUPER_USER, Role.PROJECT_SUPERVISOR],
        },
      ];

      mockAuthService.validateUser.mockResolvedValue(mockUser);
      mockAuthService.generateLoginToken.mockReturnValue(mockToken);
      mockAuthService.getUserTenants.mockResolvedValue(mockTenants);

      const result = await controller.login(loginDto);

      expect(result).toEqual({
        email: loginDto.email,
        token: mockToken,
        availableTenants: mockTenants,
      });

      expect(authService.validateUser).toHaveBeenCalledWith(
        loginDto.email,
        loginDto.password
      );
      expect(authService.generateLoginToken).toHaveBeenCalledWith(
        loginDto.email
      );
      expect(authService.getUserTenants).toHaveBeenCalledWith(loginDto.email);
    });

    it('should throw UnauthorizedException when credentials are invalid', async () => {
      mockAuthService.validateUser.mockResolvedValue(null);

      await expect(controller.login(loginDto)).rejects.toThrow(
        UnauthorizedException
      );

      expect(authService.validateUser).toHaveBeenCalledWith(
        loginDto.email,
        loginDto.password
      );
    });
  });

  describe('selectTenant', () => {
    const selectTenantDto = {
      email: 'test@example.com',
      tenantId: 1,
      token: 'valid-token',
    };

    it('should return tenant-specific token on successful selection', async () => {
      const mockTokenPayload = { email: selectTenantDto.email };
      const mockTenantToken = {
        access_token: 'tenant-specific-token',
        user: {
          id: 1,
          email: selectTenantDto.email,
          name: 'John Doe',
          tenantId: selectTenantDto.tenantId,
          roles: [Role.COMPANY_ADMIN, Role.ANNOTATOR],
        },
      };

      mockAuthService.verifyLoginToken.mockReturnValue(mockTokenPayload);
      mockAuthService.validateUserTenantAccess.mockResolvedValue(true);
      mockAuthService.generateTenantSpecificToken.mockResolvedValue(
        mockTenantToken
      );

      const result = await controller.selectTenant(
        selectTenantDto,
        mockResponse
      );

      expect(result).toBe(mockTenantToken);
      expect(authService.verifyLoginToken).toHaveBeenCalledWith(
        selectTenantDto.token
      );
      expect(authService.validateUserTenantAccess).toHaveBeenCalledWith(
        selectTenantDto.email,
        selectTenantDto.tenantId
      );
      expect(authService.generateTenantSpecificToken).toHaveBeenCalledWith(
        selectTenantDto.email,
        selectTenantDto.tenantId,
        mockResponse
      );
    });

    it('should throw UnauthorizedException when token is invalid', async () => {
      mockAuthService.verifyLoginToken.mockReturnValue(null);

      await expect(
        controller.selectTenant(selectTenantDto, mockResponse)
      ).rejects.toThrow(UnauthorizedException);

      expect(authService.verifyLoginToken).toHaveBeenCalledWith(
        selectTenantDto.token
      );
    });

    it('should throw UnauthorizedException when token email does not match request email', async () => {
      mockAuthService.verifyLoginToken.mockReturnValue({
        email: 'different@example.com',
      });

      await expect(
        controller.selectTenant(selectTenantDto, mockResponse)
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException when user does not have access to tenant', async () => {
      mockAuthService.verifyLoginToken.mockReturnValue({
        email: selectTenantDto.email,
      });
      mockAuthService.validateUserTenantAccess.mockResolvedValue(false);

      await expect(
        controller.selectTenant(selectTenantDto, mockResponse)
      ).rejects.toThrow(UnauthorizedException);

      expect(authService.validateUserTenantAccess).toHaveBeenCalledWith(
        selectTenantDto.email,
        selectTenantDto.tenantId
      );
    });
  });

  describe('refreshToken', () => {
    const mockRequest = {
      cookies: {
        refresh_token: 'valid-refresh-token',
      },
    } as Request;

    const mockRequestWithoutCookie = {
      cookies: {},
    } as Request;

    it('should return new access token on successful refresh', async () => {
      const mockNewTokens = {
        access_token: 'new-access-token',
      };

      mockAuthService.refreshAccessToken.mockResolvedValue(mockNewTokens);

      const result = await controller.refreshToken(mockRequest, mockResponse);

      expect(result).toEqual(mockNewTokens);
      expect(authService.refreshAccessToken).toHaveBeenCalledWith(
        'valid-refresh-token',
        mockResponse
      );
    });

    it('should throw UnauthorizedException when refresh token is missing', async () => {
      await expect(
        controller.refreshToken(mockRequestWithoutCookie, mockResponse)
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException when refresh token is invalid', async () => {
      mockAuthService.refreshAccessToken.mockRejectedValue(
        new UnauthorizedException('Invalid refresh token')
      );

      await expect(
        controller.refreshToken(mockRequest, mockResponse)
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});
