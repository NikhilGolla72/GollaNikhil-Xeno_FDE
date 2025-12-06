import { PrismaClient } from '@prisma/client';
import { ShopifyService } from './shopify';

export class DataSyncService {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async syncAllData(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId }
    });

    if (!tenant) throw new Error(`Tenant ${tenantId} not found`);

    const shopifyService = new ShopifyService({
      accessToken: tenant.shopifyAccessToken,
      shopifyStoreUrl: tenant.shopifyStoreUrl,
      apiVersion: process.env.SHOPIFY_API_VERSION || '2024-01'
    });

    try {
      // Sync customers
      await this.syncCustomers(tenantId, shopifyService);
      
      // Sync orders
      await this.syncOrders(tenantId, shopifyService);
      
      // Sync products
      await this.syncProducts(tenantId, shopifyService);

      // Update last sync time
      await this.prisma.tenant.update({
        where: { id: tenantId },
        data: { lastSyncedAt: new Date() }
      });

      console.log(`✅ Data sync completed for tenant: ${tenantId}`);
    } catch (error) {
      console.error(`❌ Data sync failed for tenant ${tenantId}:`, error);
      throw error;
    }
  }

  private async syncCustomers(tenantId: string, shopifyService: ShopifyService) {
    let startTime = Date.now();
    let recordCount = 0;

    const syncLog = await this.prisma.syncLog.create({
      data: {
        tenantId,
        dataType: 'customers',
        status: 'pending'
      }
    });

    try {
      let hasNextPage = true;
      let endCursor = undefined;

      while (hasNextPage) {
        const data = await shopifyService.getCustomers(100, endCursor);
        const customers = data.customers.edges.map((edge: any) => edge.node);

        for (const customer of customers) {
          const customerId = customer.id.split('/').pop();
          const totalSpend = customer.orders.edges.reduce(
            (sum: number, order: any) => sum + parseFloat(order.node.totalPriceSet.shopMoney.amount),
            0
          );

          await this.prisma.customer.upsert({
            where: {
              tenantId_shopifyCustomerId: {
                tenantId,
                shopifyCustomerId: customerId
              }
            },
            create: {
              tenantId,
              shopifyCustomerId: customerId,
              email: customer.email,
              firstName: customer.firstName,
              lastName: customer.lastName,
              phone: customer.phone,
              totalSpend,
              orderCount: customer.orders.totalCount
            },
            update: {
              email: customer.email,
              firstName: customer.firstName,
              lastName: customer.lastName,
              phone: customer.phone,
              totalSpend,
              orderCount: customer.orders.totalCount
            }
          });

          recordCount++;
        }

        hasNextPage = data.customers.pageInfo.hasNextPage;
        endCursor = data.customers.pageInfo.endCursor;
      }

      await this.prisma.syncLog.update({
        where: { id: syncLog.id },
        data: {
          status: 'success',
          recordsCount: recordCount,
          completedAt: new Date(),
          duration: Date.now() - startTime
        }
      });
    } catch (error) {
      await this.prisma.syncLog.update({
        where: { id: syncLog.id },
        data: {
          status: 'failed',
          errorMessage: (error as Error).message,
          completedAt: new Date(),
          duration: Date.now() - startTime
        }
      });
      throw error;
    }
  }

  private async syncOrders(tenantId: string, shopifyService: ShopifyService) {
    let startTime = Date.now();
    let recordCount = 0;

    const syncLog = await this.prisma.syncLog.create({
      data: {
        tenantId,
        dataType: 'orders',
        status: 'pending'
      }
    });

    try {
      let hasNextPage = true;
      let endCursor = undefined;

      while (hasNextPage) {
        const data = await shopifyService.getOrders(100, endCursor);
        const orders = data.orders.edges.map((edge: any) => edge.node);

        for (const order of orders) {
          const orderId = order.id.split('/').pop();
          const customerId = order.customer?.id.split('/').pop();

          // Find customer by Shopify ID
          let customer = null;
          if (customerId) {
            customer = await this.prisma.customer.findUnique({
              where: {
                tenantId_shopifyCustomerId: {
                  tenantId,
                  shopifyCustomerId: customerId
                }
              }
            });
          }

          const lineItems = order.lineItems.edges.map((edge: any) => ({
            id: edge.node.id,
            title: edge.node.title,
            quantity: edge.node.quantity,
            variantTitle: edge.node.variantTitle,
            price: edge.node.priceSet.shopMoney.amount
          }));

          await this.prisma.order.upsert({
            where: {
              tenantId_shopifyOrderId: {
                tenantId,
                shopifyOrderId: orderId
              }
            },
            create: {
              tenantId,
              shopifyOrderId: orderId,
              customerId: customer?.id,
              totalPrice: parseFloat(order.totalPriceSet.shopMoney.amount),
              subtotalPrice: parseFloat(order.subtotalPriceSet.shopMoney.amount),
              totalTax: parseFloat(order.totalTaxSet.shopMoney.amount),
              status: order.status,
              financialStatus: order.financialStatus,
              fulfillmentStatus: order.fulfillmentStatus,
              orderNumber: order.orderNumber,
              processedAt: order.processedAt ? new Date(order.processedAt) : null,
              shopifyCreatedAt: new Date(order.createdAt),
              lineItems: lineItems as any
            },
            update: {
              customerId: customer?.id,
              totalPrice: parseFloat(order.totalPriceSet.shopMoney.amount),
              subtotalPrice: parseFloat(order.subtotalPriceSet.shopMoney.amount),
              totalTax: parseFloat(order.totalTaxSet.shopMoney.amount),
              status: order.status,
              financialStatus: order.financialStatus,
              fulfillmentStatus: order.fulfillmentStatus,
              lineItems: lineItems as any
            }
          });

          recordCount++;
        }

        hasNextPage = data.orders.pageInfo.hasNextPage;
        endCursor = data.orders.pageInfo.endCursor;
      }

      await this.prisma.syncLog.update({
        where: { id: syncLog.id },
        data: {
          status: 'success',
          recordsCount: recordCount,
          completedAt: new Date(),
          duration: Date.now() - startTime
        }
      });
    } catch (error) {
      await this.prisma.syncLog.update({
        where: { id: syncLog.id },
        data: {
          status: 'failed',
          errorMessage: (error as Error).message,
          completedAt: new Date(),
          duration: Date.now() - startTime
        }
      });
      throw error;
    }
  }

  private async syncProducts(tenantId: string, shopifyService: ShopifyService) {
    let startTime = Date.now();
    let recordCount = 0;

    const syncLog = await this.prisma.syncLog.create({
      data: {
        tenantId,
        dataType: 'products',
        status: 'pending'
      }
    });

    try {
      let hasNextPage = true;
      let endCursor = undefined;

      while (hasNextPage) {
        const data = await shopifyService.getProducts(100, endCursor);
        const products = data.products.edges.map((edge: any) => edge.node);

        for (const product of products) {
          const productId = product.id.split('/').pop();
          const variants = product.variants.edges.map((edge: any) => ({
            id: edge.node.id,
            title: edge.node.title,
            price: edge.node.price,
            compareAtPrice: edge.node.compareAtPrice,
            inventory: edge.node.inventoryQuantity
          }));

          await this.prisma.product.upsert({
            where: {
              tenantId_shopifyProductId: {
                tenantId,
                shopifyProductId: productId
              }
            },
            create: {
              tenantId,
              shopifyProductId: productId,
              title: product.title,
              description: product.description,
              handle: product.handle,
              vendor: product.vendor,
              price: product.priceRangeV2?.minVariantPrice?.amount
                ? parseFloat(product.priceRangeV2.minVariantPrice.amount)
                : null,
              compareAtPrice: product.compareAtPriceRange?.minVariantPrice?.amount
                ? parseFloat(product.compareAtPriceRange.minVariantPrice.amount)
                : null,
              inventory: product.totalInventory || 0,
              status: product.status,
              shopifyCreatedAt: new Date(product.createdAt),
              variants: variants as any
            },
            update: {
              title: product.title,
              description: product.description,
              handle: product.handle,
              vendor: product.vendor,
              price: product.priceRangeV2?.minVariantPrice?.amount
                ? parseFloat(product.priceRangeV2.minVariantPrice.amount)
                : null,
              compareAtPrice: product.compareAtPriceRange?.minVariantPrice?.amount
                ? parseFloat(product.compareAtPriceRange.minVariantPrice.amount)
                : null,
              inventory: product.totalInventory || 0,
              status: product.status,
              variants: variants as any
            }
          });

          recordCount++;
        }

        hasNextPage = data.products.pageInfo.hasNextPage;
        endCursor = data.products.pageInfo.endCursor;
      }

      await this.prisma.syncLog.update({
        where: { id: syncLog.id },
        data: {
          status: 'success',
          recordsCount: recordCount,
          completedAt: new Date(),
          duration: Date.now() - startTime
        }
      });
    } catch (error) {
      await this.prisma.syncLog.update({
        where: { id: syncLog.id },
        data: {
          status: 'failed',
          errorMessage: (error as Error).message,
          completedAt: new Date(),
          duration: Date.now() - startTime
        }
      });
      throw error;
    }
  }
}
