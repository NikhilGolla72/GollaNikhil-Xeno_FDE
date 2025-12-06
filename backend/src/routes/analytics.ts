import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { TenantRequest } from '../middleware/tenant';

const router = Router();
const prisma = new PrismaClient();

// Get dashboard summary
router.get('/summary', async (req: TenantRequest, res: Response) => {
  try {
    const { tenantId } = req;

    if (!tenantId) {
      return res.status(400).json({ error: 'Missing tenantId' });
    }

    const [
      totalCustomers,
      totalOrders,
      totalRevenue,
      topCustomers,
      recentOrders
    ] = await Promise.all([
      prisma.customer.count({ where: { tenantId } }),
      prisma.order.count({ where: { tenantId } }),
      prisma.order.aggregate({
        where: { tenantId },
        _sum: { totalPrice: true }
      }),
      prisma.customer.findMany({
        where: { tenantId },
        orderBy: { totalSpend: 'desc' },
        take: 5,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          totalSpend: true,
          orderCount: true
        }
      }),
      prisma.order.findMany({
        where: { tenantId },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          customer: {
            select: {
              email: true,
              firstName: true,
              lastName: true
            }
          }
        }
      })
    ]);

    res.json({
      summary: {
        totalCustomers,
        totalOrders,
        totalRevenue: totalRevenue._sum.totalPrice || 0,
        topCustomers: topCustomers.map((c: any) => ({
          id: c.id,
          name: `${c.firstName} ${c.lastName}`.trim() || c.email,
          email: c.email,
          totalSpend: c.totalSpend,
          orderCount: c.orderCount
        })),
        recentOrders: recentOrders.map((o: any) => ({
          id: o.id,
          orderNumber: o.orderNumber,
          customer: o.customer?.email || 'Unknown',
          totalPrice: o.totalPrice,
          status: o.status,
          createdAt: o.createdAt
        }))
      }
    });
  } catch (error) {
    console.error('Analytics summary error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get revenue trends by date
router.get('/revenue-trends', async (req: TenantRequest, res: Response) => {
  try {
    const { tenantId } = req;
    const { startDate, endDate } = req.query;

    if (!tenantId) {
      return res.status(400).json({ error: 'Missing tenantId' });
    }

    let where: any = { tenantId };

    if (startDate || endDate) {
      where.processedAt = {};
      if (startDate) where.processedAt.gte = new Date(startDate as string);
      if (endDate) where.processedAt.lte = new Date(endDate as string);
    }

    const orders = await prisma.order.findMany({
      where,
      select: {
        processedAt: true,
        totalPrice: true
      },
      orderBy: { processedAt: 'asc' }
    });

    // Group by date
    const trendsByDate: { [key: string]: number } = {};

    orders.forEach((order: any) => {
      if (order.processedAt) {
        const dateStr = order.processedAt.toISOString().split('T')[0];
        trendsByDate[dateStr] = (trendsByDate[dateStr] || 0) + order.totalPrice;
      }
    });

    const trends = Object.entries(trendsByDate).map(([date, revenue]) => ({
      date,
      revenue
    }));

    res.json({ trends });
  } catch (error) {
    console.error('Revenue trends error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get orders by status
router.get('/orders-by-status', async (req: TenantRequest, res: Response) => {
  try {
    const { tenantId } = req;

    if (!tenantId) {
      return res.status(400).json({ error: 'Missing tenantId' });
    }

    const statuses = await prisma.order.groupBy({
      by: ['status'],
      where: { tenantId },
      _count: {
        id: true
      },
      _sum: {
        totalPrice: true
      }
    });

    res.json({
      ordersByStatus: statuses.map((s: any) => ({
        status: s.status,
        count: s._count.id,
        revenue: s._sum.totalPrice
      }))
    });
  } catch (error) {
    console.error('Orders by status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get customer growth over time
router.get('/customer-growth', async (req: TenantRequest, res: Response) => {
  try {
    const { tenantId } = req;

    if (!tenantId) {
      return res.status(400).json({ error: 'Missing tenantId' });
    }

    const customers = await prisma.customer.findMany({
      where: { tenantId },
      select: { createdAt: true },
      orderBy: { createdAt: 'asc' }
    });

    // Group by month
    const growthByMonth: { [key: string]: number } = {};
    let cumulativeCount = 0;

    customers.forEach((c: any) => {
      const monthStr = c.createdAt.toISOString().slice(0, 7); // YYYY-MM
      if (!growthByMonth[monthStr]) {
        growthByMonth[monthStr] = 0;
      }
      cumulativeCount++;
      growthByMonth[monthStr] = cumulativeCount;
    });

    const growth = Object.entries(growthByMonth).map(([month, count]) => ({
      month,
      cumulativeCustomers: count
    }));

    res.json({ growth });
  } catch (error) {
    console.error('Customer growth error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
