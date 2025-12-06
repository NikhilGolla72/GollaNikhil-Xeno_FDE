import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { TenantRequest } from '../middleware/tenant';
import { DataSyncService } from '../services/dataSyncService';

const router = Router();
const prisma = new PrismaClient();
const dataSyncService = new DataSyncService(prisma);

// Trigger data sync
router.post('/trigger', async (req: TenantRequest, res: Response) => {
  try {
    const { tenantId } = req;

    if (!tenantId) {
      return res.status(400).json({ error: 'Missing tenantId' });
    }

    // Trigger sync (returns immediately, sync happens in background)
    dataSyncService.syncAllData(tenantId)
      .catch(error => console.error(`Sync failed for tenant ${tenantId}:`, error));

    res.json({ message: 'Sync triggered', tenantId });
  } catch (error) {
    console.error('Sync trigger error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get sync status
router.get('/status', async (req: TenantRequest, res: Response) => {
  try {
    const { tenantId } = req;

    if (!tenantId) {
      return res.status(400).json({ error: 'Missing tenantId' });
    }

    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { lastSyncedAt: true, isActive: true }
    });

    if (!tenant) {
      return res.status(404).json({ error: 'Tenant not found' });
    }

    const recentLogs = await prisma.syncLog.findMany({
      where: { tenantId },
      orderBy: { startedAt: 'desc' },
      take: 10
    });

    res.json({
      status: {
        lastSyncedAt: tenant.lastSyncedAt,
        isActive: tenant.isActive,
        recentSyncs: recentLogs.map((log: any) => ({
          id: log.id,
          dataType: log.dataType,
          status: log.status,
          recordsCount: log.recordsCount,
          duration: log.duration,
          startedAt: log.startedAt,
          completedAt: log.completedAt,
          errorMessage: log.errorMessage
        }))
      }
    });
  } catch (error) {
    console.error('Sync status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
