import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import cron from 'node-cron';

// Routes
import authRoutes from './routes/auth';
import tenantRoutes from './routes/tenant';
import analyticsRoutes from './routes/analytics';
import webhookRoutes from './routes/webhooks';
import syncRoutes from './routes/sync';

// Services
import { ShopifyService } from './services/shopify';
import { DataSyncService } from './services/dataSyncService';

// Middleware
import { authMiddleware } from './middleware/auth';
import { tenantMiddleware } from './middleware/tenant';
import { errorHandler } from './middleware/errorHandler';

dotenv.config();

const app: Express = express();
const prisma = new PrismaClient();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// Public routes (no auth required)
app.use('/auth', authRoutes);

// Protected routes (auth required)
app.use('/tenants', authMiddleware, tenantRoutes);
app.use('/sync', authMiddleware, tenantMiddleware, syncRoutes);
app.use('/analytics', authMiddleware, tenantMiddleware, analyticsRoutes);

// Webhook routes (no auth - Shopify signature verification)
app.use('/webhooks', webhookRoutes);

// Error handling
app.use(errorHandler);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Not found' });
});

// Initialize scheduled jobs
const dataSyncService = new DataSyncService(prisma);

// Sync data every 6 hours
cron.schedule('0 */6 * * *', async () => {
  console.log('[Cron] Starting periodic data sync...');
  try {
    const tenants = await prisma.tenant.findMany({ where: { isActive: true } });
    for (const tenant of tenants) {
      await dataSyncService.syncAllData(tenant.id);
    }
  } catch (error) {
    console.error('[Cron] Error in periodic sync:', error);
  }
});

// Cleanup old webhook logs weekly
cron.schedule('0 0 * * 0', async () => {
  console.log('[Cron] Cleaning up old webhook logs...');
  try {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    await prisma.webhookLog.deleteMany({
      where: { receivedAt: { lt: weekAgo } }
    });
  } catch (error) {
    console.error('[Cron] Error cleaning webhook logs:', error);
  }
});

// Start server
app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n⏹️  Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

export default app;
