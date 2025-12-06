import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create a test user
  const user = await prisma.user.upsert({
    where: { email: 'demo@xeno.com' },
    update: {},
    create: {
      email: 'demo@xeno.com',
      passwordHash: await bcrypt.hash('demo123456', 10),
      firstName: 'Demo',
      lastName: 'User'
    }
  });

  console.log('✅ Created user:', user.email);

  // Create a test tenant
  const tenant = await prisma.tenant.upsert({
    where: { shopifyStoreUrl: 'https://demo-store.myshopify.com' },
    update: {},
    create: {
      name: 'Demo Store',
      shopifyStoreUrl: 'https://demo-store.myshopify.com',
      shopifyAccessToken: 'shpat_demo_token_xxxxx',
      shopifyAppId: 'app_demo_xxxxx',
      adminId: user.id,
      users: {
        create: {
          userId: user.id,
          role: 'admin'
        }
      }
    },
    include: { users: true }
  });

  console.log('✅ Created tenant:', tenant.name);

  // Create sample customers
  for (let i = 1; i <= 5; i++) {
    await prisma.customer.upsert({
      where: {
        tenantId_shopifyCustomerId: {
          tenantId: tenant.id,
          shopifyCustomerId: `cust_demo_${i}`
        }
      },
      update: {},
      create: {
        tenantId: tenant.id,
        shopifyCustomerId: `cust_demo_${i}`,
        email: `customer${i}@example.com`,
        firstName: `Customer`,
        lastName: `${i}`,
        totalSpend: 1000 + i * 500,
        orderCount: 5 + i
      }
    });
  }

  console.log('✅ Created 5 sample customers');

  // Create sample orders
  const customers = await prisma.customer.findMany({
    where: { tenantId: tenant.id },
    take: 5
  });

  for (let i = 0; i < customers.length; i++) {
    for (let j = 1; j <= 3; j++) {
      await prisma.order.upsert({
        where: {
          tenantId_shopifyOrderId: {
            tenantId: tenant.id,
            shopifyOrderId: `order_demo_${i}_${j}`
          }
        },
        update: {},
        create: {
          tenantId: tenant.id,
          shopifyOrderId: `order_demo_${i}_${j}`,
          customerId: customers[i].id,
          totalPrice: 100 + Math.random() * 900,
          subtotalPrice: 100 + Math.random() * 800,
          totalTax: 10 + Math.random() * 50,
          status: ['completed', 'pending'][Math.floor(Math.random() * 2)],
          financialStatus: 'paid',
          fulfillmentStatus: 'shipped',
          orderNumber: 1000 + i * 100 + j,
          processedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)
        }
      });
    }
  }

  console.log('✅ Created 15 sample orders');

  // Create sample products
  for (let i = 1; i <= 10; i++) {
    await prisma.product.upsert({
      where: {
        tenantId_shopifyProductId: {
          tenantId: tenant.id,
          shopifyProductId: `prod_demo_${i}`
        }
      },
      update: {},
      create: {
        tenantId: tenant.id,
        shopifyProductId: `prod_demo_${i}`,
        title: `Demo Product ${i}`,
        description: `Sample product for testing and demonstration`,
        handle: `demo-product-${i}`,
        vendor: 'Demo Vendor',
        price: 10 + i * 5,
        compareAtPrice: 15 + i * 7,
        inventory: Math.floor(Math.random() * 100),
        status: 'active'
      }
    });
  }

  console.log('✅ Created 10 sample products');

  console.log('🎉 Database seed completed successfully!');
  console.log('\n📝 Test Credentials:');
  console.log('   Email: demo@xeno.com');
  console.log('   Password: demo123456');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
