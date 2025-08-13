// src/modules/auth/auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { SelectTenantResponseDto, UserResponseDto } from './dto';
import { Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { SignupDto } from './dto';
import { Role } from '@prisma/client';

export interface TokenPayload {
  sub: string;
  email: string;
  role: Role;
}

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private prisma: PrismaService
  ) {}

  private setRefreshTokenCookie(response: Response, token: string) {
    response.cookie('refresh_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 1 * 24 * 60 * 60 * 1000, // 1 day
      path: '/auth/refresh',
    });
  }

  private clearRefreshTokenCookie(response: Response) {
    response.clearCookie('refresh_token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/auth/refresh',
    });
  }

  async validateUser(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    if (user && (await bcrypt.compare(password, user.password))) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  generateLoginToken(user: { id: string; email: string; role: Role }): string {
    const token = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return token;
  }

  verifyLoginToken(token: string): { email: string } | null {
    try {
      const decoded = this.jwtService.verify<{ email: string }>(token) as {
        email: string;
      };

      return { email: decoded.email };
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  generateTokens(payload: TokenPayload) {
    const accessToken = this.jwtService.sign(payload);

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('auth.refreshSecret'),
      expiresIn: this.configService.get<string>('auth.refreshExpiresIn'),
    });

    return {
      accessToken,
      refreshToken,
    };
  }

  async refreshAccessToken(refreshTokenOld: string, response: Response) {
    try {
      const decoded = await this.jwtService.verify<TokenPayload>(
        refreshTokenOld,
        {
          secret: this.configService.get<string>('auth.refreshSecret'),
        }
      );

      const user = await this.prisma.user.findUnique({
        where: { id: decoded.sub },
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      const payload: TokenPayload = {
        sub: user.id,
        email: user.email,
        role: user.role,
      };

      const { accessToken, refreshToken } = this.generateTokens(payload);

      this.setRefreshTokenCookie(response, refreshToken);

      return {
        access_token: accessToken,
      };
    } catch (error) {
      console.log(error);
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async generateTenantSpecificToken(
    email: string,
    response: Response
  ): Promise<SelectTenantResponseDto> {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const payload: TokenPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const { accessToken, refreshToken } = this.generateTokens(payload);

    this.setRefreshTokenCookie(response, refreshToken);

    return {
      access_token: accessToken,
    };
  }

  async findUserByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async createUser(signupDto: SignupDto) {
    try {
      const hashedPassword = await bcrypt.hash(signupDto.password, 10);

      if (signupDto.role === Role.WORKER) {
        return this.prisma.user.create({
          data: {
            email: signupDto.email,
            firstName: signupDto.firstName,
            lastName: signupDto.lastName,
            password: hashedPassword,
            role: Role.WORKER,
            country: signupDto.country,
          },
        });
      } else if (signupDto.role === Role.REQUESTER) {
        return this.prisma.user.create({
          data: {
            email: signupDto.email,
            firstName: signupDto.firstName,
            lastName: signupDto.lastName,
            password: hashedPassword,
            role: Role.REQUESTER,
            country: signupDto.country,
          },
        });
      }

      throw new UnauthorizedException('Invalid role');
    } catch (error) {
      console.error('Error in createUser:', error);
      throw error;
    }
  }

  async getCurrentUser(userId: string): Promise<UserResponseDto> {
    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }

  async logout(response: Response, token?: string) {
    try {
      // Clear the refresh token cookie
      this.clearRefreshTokenCookie(response);

      // Optionally, you could add token to a blacklist here
      // for additional security (requires Redis or similar)
      if (token) {
        // TODO: Add token to blacklist if implementing token invalidation
        console.log('Token could be added to blacklist:', token);
      }

      return {
        message: 'User logged out successfully',
      };
    } catch (error) {
      console.error('Error during logout:', error);
      // Even if there's an error, we should still clear the cookie
      this.clearRefreshTokenCookie(response);

      return {
        message: 'User logged out successfully',
      };
    }
  }
}
