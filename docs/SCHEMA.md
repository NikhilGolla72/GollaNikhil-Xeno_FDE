# Database Schema Documentation

## Schema Overview

The database uses **PostgreSQL** with **Prisma ORM** for type safety and migrations.

---

## Core Tables

### 1. User

User authentication and profile information.

```sql
CREATE TABLE User (
  id                TEXT PRIMARY KEY,
  email             TEXT NOT NULL UNIQUE,
  passwordHash      TEXT NOT NULL,
  firstName         TEXT,
  lastName          TEXT,
  createdAt         TIMESTAMP DEFAULT NOW(),
  updatedAt         TIMESTAMP DEFAULT NOW(),
  lastLoginAt       TIMESTAMP
);
```

**Indexes:**
- `email` (UNIQUE)

**Relations:**
- One-to-many: `Tenant` (as admin)
- One-to-many: `UserTenant` (memberships)

---

### 2. Tenant

Represents a single Shopify store (multi-tenancy root).

```sql
CREATE TABLE Tenant (
  id                TEXT PRIMARY KEY,
  name              TEXT NOT NULL,
  shopifyStoreUrl   TEXT NOT NULL UNIQUE,
  shopifyAccessToken TEXT NOT NULL,
  shopifyAppId      TEXT NOT NULL,
  adminId           TEXT NOT NULL (FK),
  createdAt         TIMESTAMP DEFAULT NOW(),
  updatedAt         TIMESTAMP DEFAULT NOW(),
  isActive          BOOLEAN DEFAULT true,
  lastSyncedAt      TIMESTAMP
);
```

**Indexes:**
- `shopifyStoreUrl` (UNIQUE)
- `isActive`
- `adminId`

**Relations:**
- Many-to-one: `User` (admin)
- One-to-many: `UserTenant` (members)
- One-to-many: `Customer`
- One-to-many: `Order`
- One-to-many: `Product`
- One-to-many: `SyncLog`
- One-to-many: `WebhookLog`

**Data Isolation:**
Every table with `tenantId` enforces multi-tenancy:
```
WHERE tenantId = <current_tenant_id>
```

---

### 3. UserTenant

Maps users to tenants with role-based access control.

```sql
CREATE TABLE UserTenant (
  id        TEXT PRIMARY KEY,
  userId    TEXT NOT NULL (FK),
  tenantId  TEXT NOT NULL (FK),
  role      TEXT DEFAULT 'viewer',  -- viewer, editor, admin
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW(),
  UNIQUE(userId, tenantId)
);
```

**Indexes:**
- `(userId, tenantId)` (UNIQUE)
- `tenantId`

**Roles:**
- `viewer`: Read-only access
- `editor`: Can manage data
- `admin`: Full access including user management

---

### 4. Customer

Shopify customer data with aggregated metrics.

```sql
CREATE TABLE Customer (
  id                TEXT PRIMARY KEY,
  tenantId          TEXT NOT NULL (FK),
  shopifyCustomerId TEXT NOT NULL,
  email             TEXT,
  firstName         TEXT,
  lastName          TEXT,
  phone             TEXT,
  totalSpend        DECIMAL(12,2) DEFAULT 0,
  orderCount        INTEGER DEFAULT 0,
  createdAt         TIMESTAMP DEFAULT NOW(),
  updatedAt         TIMESTAMP DEFAULT NOW(),
  shopifyCreatedAt  TIMESTAMP,
  UNIQUE(tenantId, shopifyCustomerId)
);
```

**Indexes:**
- `(tenantId, shopifyCustomerId)` (UNIQUE)
- `tenantId`
- `email`
- `totalSpend` (for top customers query)
- `createdAt` (for analytics)

**Analytics Usage:**
- `totalSpend`: Revenue by customer
- `orderCount`: Purchase frequency
- Aggregations: SUM(totalSpend), COUNT(*), AVG(orderCount)

---

### 5. Order

Shopify order data with flexible line items storage.

```sql
CREATE TABLE "Order" (
  id                TEXT PRIMARY KEY,
  tenantId          TEXT NOT NULL (FK),
  shopifyOrderId    TEXT NOT NULL,
  customerId        TEXT (FK),
  totalPrice        DECIMAL(12,2) NOT NULL,
  subtotalPrice     DECIMAL(12,2),
  totalTax          DECIMAL(12,2),
  status            TEXT,  -- pending, completed, cancelled
  financialStatus   TEXT,  -- authorized, paid, refunded, voided
  fulfillmentStatus TEXT,  -- unshipped, partial, shipped, cancelled
  orderNumber       INTEGER NOT NULL,
  processedAt       TIMESTAMP,
  createdAt         TIMESTAMP DEFAULT NOW(),
  updatedAt         TIMESTAMP DEFAULT NOW(),
  shopifyCreatedAt  TIMESTAMP,
  lineItems         JSONB,  -- Flexible storage
  UNIQUE(tenantId, shopifyOrderId),
  FOREIGN KEY(customerId) REFERENCES Customer(id)
);
```

**Indexes:**
- `(tenantId, shopifyOrderId)` (UNIQUE)
- `tenantId`
- `customerId`
- `status`
- `processedAt` (for date range queries)
- `createdAt`

**JSONB Structure (lineItems):**
```json
[
  {
    "id": "line_item_123",
    "title": "Product Name",
    "quantity": 2,
    "variantTitle": "Red / Large",
    "price": "49.99"
  }
]
```

**Analytics Usage:**
- Revenue trends: GROUP BY date
- Order status breakdown: COUNT(*) BY status
- Customer lifetime value: SUM(totalPrice) BY customerId

---

### 6. Product

Shopify product catalog with variants.

```sql
CREATE TABLE Product (
  id                TEXT PRIMARY KEY,
  tenantId          TEXT NOT NULL (FK),
  shopifyProductId  TEXT NOT NULL,
  title             TEXT NOT NULL,
  description       TEXT,
  handle            TEXT,
  vendor            TEXT,
  price             DECIMAL(12,2),
  compareAtPrice    DECIMAL(12,2),
  inventory         INTEGER DEFAULT 0,
  status            TEXT DEFAULT 'active',  -- active, archived, draft
  createdAt         TIMESTAMP DEFAULT NOW(),
  updatedAt         TIMESTAMP DEFAULT NOW(),
  shopifyCreatedAt  TIMESTAMP,
  variants          JSONB,
  UNIQUE(tenantId, shopifyProductId)
);
```

**Indexes:**
- `(tenantId, shopifyProductId)` (UNIQUE)
- `tenantId`
- `status`
- `createdAt`

**JSONB Structure (variants):**
```json
[
  {
    "id": "variant_123",
    "title": "Red / Large",
    "price": "49.99",
    "compareAtPrice": "59.99",
    "inventory": 15
  }
]
```

---

### 7. SyncLog

Audit trail for all data synchronization operations.

```sql
CREATE TABLE SyncLog (
  id                TEXT PRIMARY KEY,
  tenantId          TEXT NOT NULL (FK),
  dataType          TEXT NOT NULL,  -- customers, orders, products
  status            TEXT,  -- pending, success, failed
  recordsCount      INTEGER DEFAULT 0,
  errorMessage      TEXT,
  startedAt         TIMESTAMP DEFAULT NOW(),
  completedAt       TIMESTAMP,
  duration          INTEGER,  -- milliseconds
  FOREIGN KEY(tenantId) REFERENCES Tenant(id)
);
```

**Indexes:**
- `tenantId`
- `dataType`
- `status`
- `startedAt` (for recent syncs)

**Analytics:**
- Sync performance monitoring
- Error tracking and debugging
- Data completeness validation

---

### 8. WebhookLog

Audit trail for Shopify webhook events.

```sql
CREATE TABLE WebhookLog (
  id                TEXT PRIMARY KEY,
  tenantId          TEXT NOT NULL (FK),
  eventType         TEXT NOT NULL,  -- orders/create, products/update, etc.
  shopifyEventId    TEXT,
  status            TEXT,  -- received, processed, failed
  payload           JSONB NOT NULL,
  errorMessage      TEXT,
  receivedAt        TIMESTAMP DEFAULT NOW(),
  processedAt       TIMESTAMP,
  FOREIGN KEY(tenantId) REFERENCES Tenant(id)
);
```

**Indexes:**
- `tenantId`
- `eventType`
- `status`
- `receivedAt`

**Auto-Cleanup:** Logs older than 7 days are deleted via cron job

---

## Relationships Diagram

```
User
├─ 1→∞ Tenant (as admin)
└─ 1→∞ UserTenant (memberships)

Tenant
├─ ∞←1 User (admin)
├─ 1→∞ UserTenant (members)
├─ 1→∞ Customer
├─ 1→∞ Order
├─ 1→∞ Product
├─ 1→∞ SyncLog
└─ 1→∞ WebhookLog

Customer
├─ ∞←1 Tenant
└─ 1→∞ Order

Order
├─ ∞←1 Tenant
└─ ∞←1 Customer
```

---

## Query Performance Tips

### 1. Fetch Top 5 Customers by Spend
```sql
SELECT id, email, firstName, lastName, totalSpend, orderCount
FROM Customer
WHERE tenantId = $1
ORDER BY totalSpend DESC
LIMIT 5;
```
**Use Index:** `Customer(tenantId, totalSpend DESC)`

### 2. Revenue Trends by Date
```sql
SELECT DATE(processedAt) as date, SUM(totalPrice) as revenue
FROM "Order"
WHERE tenantId = $1 AND processedAt BETWEEN $2 AND $3
GROUP BY DATE(processedAt)
ORDER BY date ASC;
```
**Use Index:** `Order(tenantId, processedAt)`

### 3. Orders by Status
```sql
SELECT status, COUNT(*) as count, SUM(totalPrice) as revenue
FROM "Order"
WHERE tenantId = $1
GROUP BY status;
```
**Use Index:** `Order(tenantId, status)`

### 4. Recent Sync History
```sql
SELECT id, dataType, status, recordsCount, duration, startedAt
FROM SyncLog
WHERE tenantId = $1
ORDER BY startedAt DESC
LIMIT 10;
```
**Use Index:** `SyncLog(tenantId, startedAt DESC)`

---

## Constraints & Defaults

### Foreign Key Constraints
- `Tenant.adminId` → `User.id` (CASCADE on delete)
- `UserTenant.userId` → `User.id` (CASCADE on delete)
- `UserTenant.tenantId` → `Tenant.id` (CASCADE on delete)
- `Customer.tenantId` → `Tenant.id` (CASCADE on delete)
- `Order.tenantId` → `Tenant.id` (CASCADE on delete)
- `Order.customerId` → `Customer.id` (SET NULL on delete)
- `Product.tenantId` → `Tenant.id` (CASCADE on delete)
- `SyncLog.tenantId` → `Tenant.id` (CASCADE on delete)
- `WebhookLog.tenantId` → `Tenant.id` (CASCADE on delete)

### Unique Constraints
- `User.email`
- `Tenant.shopifyStoreUrl`
- `Customer(tenantId, shopifyCustomerId)`
- `Order(tenantId, shopifyOrderId)`
- `Product(tenantId, shopifyProductId)`
- `UserTenant(userId, tenantId)`

---

## Backup & Recovery

For PostgreSQL backups:

```bash
# Full backup
pg_dump -U postgres xeno_fde > backup.sql

# Restore
psql -U postgres xeno_fde < backup.sql

# Point-in-time recovery (with WAL logs)
pg_basebackup -D /var/lib/postgresql/backup -Fp
```

---

## Migration History

Migrations are managed via Prisma:

```bash
# Create migration
npx prisma migrate dev --name <migration_name>

# Deploy migrations
npx prisma migrate deploy

# Reset database (dev only)
npx prisma migrate reset
```

All migrations stored in `prisma/migrations/`
