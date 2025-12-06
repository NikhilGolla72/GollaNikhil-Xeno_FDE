import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { ShopifyService } from '../services/shopify';

const router = Router();
const prisma = new PrismaClient();

// Shopify webhook handler
router.post('/:topic', async (req: Request, res: Response) => {
  try {
    const { topic } = req.params;
    const hmac = req.headers['x-shopify-hmac-sha256'] as string;
    const body = JSON.stringify(req.body);

    // Verify signature
    const secret = process.env.WEBHOOK_SECRET || 'secret';
    if (!ShopifyService.verifyWebhookSignature(body, hmac, secret)) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const payload = req.body;
    const shopDomain = req.headers['x-shopify-shop-api-call-limit'] ? 
      (req.headers['x-shopify-shop-api-call-limit'] as string).split('/')[0] : 
      null;

    // Find tenant by Shopify store URL
    let tenant = null;
    if (payload.admin_api_access_token_obtained) {
      // OAuth flow
      tenant = await prisma.tenant.findFirst({
        where: { shopifyAppId: payload.api_client_id }
      });
    } else {
      // Regular webhook - get shop from payload
      const shopName = (payload.myshopify_domain || payload.shop?.myshopify_domain || '').replace('.myshopify.com', '');
      if (shopName) {
        tenant = await prisma.tenant.findFirst({
          where: {
            shopifyStoreUrl: {
              contains: shopName
            }
          }
        });
      }
    }

    if (!tenant) {
      console.log(`[Webhook] No tenant found for topic ${topic}`);
      return res.status(200).json({ message: 'Webhook received' }); // Return 200 to prevent Shopify retries
    }

    // Log webhook
    await prisma.webhookLog.create({
      data: {
        tenantId: tenant.id,
        eventType: topic,
        status: 'received',
        payload: payload
      }
    });

    // Process based on topic
    if (topic === 'orders/create' || topic === 'orders/updated') {
      // Order webhook would be processed here
      console.log(`[Webhook] Processing order for tenant ${tenant.id}`);
    } else if (topic === 'products/create' || topic === 'products/update') {
      // Product webhook would be processed here
      console.log(`[Webhook] Processing product for tenant ${tenant.id}`);
    } else if (topic === 'customers/create' || topic === 'customers/update') {
      // Customer webhook would be processed here
      console.log(`[Webhook] Processing customer for tenant ${tenant.id}`);
    }

    // Update webhook log
    await prisma.webhookLog.updateMany({
      where: {
        tenantId: tenant.id,
        eventType: topic,
        status: 'received'
      },
      data: {
        status: 'processed',
        processedAt: new Date()
      }
    });

    res.status(200).json({ message: 'Webhook processed' });
  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(200).json({ message: 'Webhook received' }); // Return 200 to prevent Shopify retries
  }
});

export default router;
