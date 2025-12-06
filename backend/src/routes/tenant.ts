import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

interface CreateTenantBody {
  name: string;
  shopifyStoreUrl: string;
  shopifyAccessToken: string;
  shopifyAppId?: string;
}

// Create new tenant (store)
router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const { name, shopifyStoreUrl, shopifyAccessToken, shopifyAppId } = req.body as CreateTenantBody;

    if (!name || !shopifyStoreUrl || !shopifyAccessToken) {
      return res.status(400).json({ 
        error: 'Missing required fields: name, shopifyStoreUrl, shopifyAccessToken'
      });
    }

    // Check if tenant already exists
    const existingTenant = await prisma.tenant.findUnique({
      where: { shopifyStoreUrl }
    });

    if (existingTenant) {
      return res.status(400).json({ error: 'Tenant already exists for this store' });
    }

    const tenant = await prisma.tenant.create({
      data: {
        name,
        shopifyStoreUrl,
        shopifyAccessToken,
        shopifyAppId,
        adminId: req.userId!,
        userTenants: {
          create: {
            userId: req.userId!,
            role: 'admin'
          }
        }
      },
      include: {
        userTenants: true
      }
    });

    res.status(201).json({
      id: tenant.id,
      name: tenant.name,
      shopifyStoreUrl: tenant.shopifyStoreUrl,
      createdAt: tenant.createdAt
    });
  } catch (error) {
    console.error('Create tenant error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// List user's tenants
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const tenants = await prisma.userTenant.findMany({
      where: { userId: req.userId! },
      include: {
        tenant: true
      }
    });

    res.json({
      tenants: tenants.map((ut: any) => ({
        id: ut.tenant.id,
        name: ut.tenant.name,
        shopifyStoreUrl: ut.tenant.shopifyStoreUrl,
        role: ut.role,
        isActive: ut.tenant.isActive,
        lastSyncedAt: ut.tenant.lastSyncedAt,
        createdAt: ut.tenant.createdAt
      }))
    });
  } catch (error) {
    console.error('List tenants error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get tenant details
router.get('/:tenantId', async (req: AuthRequest, res: Response) => {
  try {
    const { tenantId } = req.params;

    // Verify user has access
    const access = await prisma.userTenant.findUnique({
      where: {
        userId_tenantId: {
          userId: req.userId!,
          tenantId
        }
      }
    });

    if (!access) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      include: {
        userTenants: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true
              }
            }
          }
        }
      }
    });

    if (!tenant) {
      return res.status(404).json({ error: 'Tenant not found' });
    }

    res.json({
      id: tenant.id,
      name: tenant.name,
      shopifyStoreUrl: tenant.shopifyStoreUrl,
      isActive: tenant.isActive,
      lastSyncedAt: tenant.lastSyncedAt,
      createdAt: tenant.createdAt,
      users: tenant.userTenants.map((ut: any) => ({
        id: ut.user.id,
        email: ut.user.email,
        firstName: ut.user.firstName,
        lastName: ut.user.lastName,
        role: ut.role
      }))
    });
  } catch (error) {
    console.error('Get tenant error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
