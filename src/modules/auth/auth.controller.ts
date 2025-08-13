import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiBody,
  ApiBearerAuth,
  ApiCookieAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { Public } from './decorators/public.decorator';
import {
  LoginDto,
  LoginResponseDto,
  SelectTenantResponseDto,
  UnauthorizedResponseDto,
  SignupDto,
  UserResponseDto,
  SignupResponseDto,
  LogoutResponseDto,
} from './dto';
import { Role } from '@prisma/client';

// Extend the Request interface to include the user property
interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: Role;
    firstName: string;
    lastName: string;
    country: string;
  };
}

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Public()
  @Post('signup')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Sign up a new user' })
  @ApiBody({ type: SignupDto })
  @ApiResponse({
    status: 201,
    description: 'User registered successfully',
    type: SignupResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data',
  })
  @ApiResponse({
    status: 409,
    description: 'Email already exists',
  })
  async signup(@Body() signupDto: SignupDto) {
    try {
      if (!signupDto.email) {
        throw new BadRequestException('Email is required');
      }

      const existingUser = await this.authService.findUserByEmail(
        signupDto.email
      );
      if (existingUser) {
        throw new ConflictException('Email already exists');
      }

      // Create user
      const user = await this.authService.createUser(signupDto);

      // Generate token
      const token = this.authService.generateLoginToken({
        id: user.id,
        email: signupDto.email,
        role: user.role,
      });

      return {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          country: user.country,
          role: user.role,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
        session: {
          access_token: token,
          refresh_token: token,
          expires_at: Date.now() + 15 * 60 * 1000, // 15 minutes from now
        },
        message: 'User registered successfully',
      };
    } catch (error) {
      if (
        error instanceof ConflictException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Registration failed');
    }
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login a user' })
  @ApiBody({ type: LoginDto })
  @ApiResponse({
    status: 200,
    description: 'User logged in successfully',
    type: LoginResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid credentials',
    type: UnauthorizedResponseDto,
    schema: {
      example: {
        statusCode: 401,
        message: 'Invalid credentials',
        error: 'Unauthorized',
      },
    },
  })
  async login(@Body() loginDto: LoginDto) {
    const user = await this.authService.validateUser(
      loginDto.email,
      loginDto.password
    );

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.authService.generateLoginToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        country: user.country,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      session: {
        access_token: token,
        refresh_token: token,
        expires_at: Date.now() + 15 * 60 * 1000, // 15 minutes from now
      },
    };
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiCookieAuth('refresh_token')
  @ApiOperation({
    summary: 'Refresh access token',
    description:
      'Uses HttpOnly refresh token cookie to generate new access token',
  })
  @ApiResponse({
    status: 200,
    description: 'New access and refresh tokens',
    headers: {
      'Set-Cookie': {
        description: 'HTTP-only refresh token cookie',
        schema: {
          type: 'string',
          example:
            'refresh_token=eyJhbGciOiJIUzI1...; HttpOnly; Secure; SameSite=Strict; Path=/auth/refresh',
        },
      },
    },
    type: SelectTenantResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid refresh token',
    type: UnauthorizedResponseDto,
  })
  async refreshToken(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response
  ) {
    try {
      const refreshToken = request.cookies?.['refresh_token'] as string;
      if (!refreshToken) {
        throw new UnauthorizedException('Refresh token not found');
      }

      return this.authService.refreshAccessToken(refreshToken, response);
    } catch (error) {
      throw new UnauthorizedException(
        (error as Error).message || 'Unauthorized'
      );
    }
  }

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Logout user' })
  @ApiResponse({
    status: 200,
    description: 'User logged out successfully',
    type: LogoutResponseDto,
  })
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response
  ) {
    // Extract token from Authorization header if present
    const authHeader = request.headers.authorization;
    const token = authHeader?.replace('Bearer ', '');

    return this.authService.logout(response, token);
  }

  @Get('me')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get current user information' })
  @ApiResponse({
    status: 200,
    description: 'Current user information retrieved successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing token',
    type: UnauthorizedResponseDto,
  })
  async getCurrentUser(@Req() request: AuthenticatedRequest) {
    // The user is already validated by the JWT guard
    // We can access the user from the request object
    const user = request.user;

    if (!user || !user.id) {
      throw new UnauthorizedException('User not found');
    }

    return this.authService.getCurrentUser(user.id);
  }
}
