import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { WsException } from '@nestjs/websockets';
import { UsersService } from '../../users/users.service';

interface AuthenticatedSocket {
  handshake: {
    headers: {
      authorization?: string;
    };
    auth?: {
      token?: string;
    };
  };
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

@Injectable()
export class WsJwtGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private usersService: UsersService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const client = context.switchToWs().getClient<AuthenticatedSocket>();

      // Check if user is already authenticated (from connection)
      if (client.user) {
        return true;
      }

      // Extract token from handshake
      const token = this.extractTokenFromClient(client);

      if (!token) {
        throw new WsException('Unauthorized');
      }

      const payload = await this.jwtService.verifyAsync(token);
      const user = await this.usersService.findById(payload.sub);

      if (!user) {
        throw new WsException('Unauthorized');
      }

      // Attach user to client for future use
      client.user = {
        id: user.id,
        email: user.email,
        role: user.role,
      };

      return true;
    } catch {
      throw new WsException('Unauthorized');
    }
  }

  private extractTokenFromClient(client: AuthenticatedSocket): string | null {
    const authHeader = client.handshake.headers.authorization;
    const authToken = client.handshake.auth?.token;

    if (authHeader?.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }

    if (authToken) {
      return authToken;
    }

    return null;
  }
}
