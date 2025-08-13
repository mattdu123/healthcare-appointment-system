import {
  ExecutionContext,
  UnauthorizedException,
  createParamDecorator,
} from '@nestjs/common';
import { Request } from 'express';

export const CurrentTenant = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): number => {
    const request = ctx.switchToHttp().getRequest<Request>();
    const tenantId = request.headers['x-tenant-id'];

    if (!tenantId) {
      throw new UnauthorizedException('Tenant ID is required');
    }

    const parsedTenantId = Number(tenantId);
    if (isNaN(parsedTenantId) || !Number.isInteger(parsedTenantId)) {
      throw new UnauthorizedException('Invalid Tenant ID format');
    }

    return parsedTenantId;
  },
);
