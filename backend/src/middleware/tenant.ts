import { Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from './auth';

export interface TenantRequest extends AuthRequest {
  tenantId?: string;
}

const prisma = new PrismaClient();

export const tenantMiddleware = async (
  req: TenantRequest,
  res: Response,
  next: NextFunction
) => {
  const tenantId = req.query.tenantId as string;

  if (!tenantId) {
    return res.status(400).json({ error: 'Missing tenantId query parameter' });
  }

  try {
    // Verify user has access to this tenant
    const access = await prisma.userTenant.findUnique({
      where: {
        userId_tenantId: {
          userId: req.userId!,
          tenantId: tenantId
        }
      }
    });

    if (!access) {
      return res.status(403).json({ error: 'Forbidden: No access to this tenant' });
    }

    req.tenantId = tenantId;
    next();
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};
