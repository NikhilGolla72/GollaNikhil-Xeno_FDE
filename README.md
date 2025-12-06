# Xeno FDE - Shopify Data Ingestion & Analytics Platform

A **production-ready, multi-tenant Shopify data ingestion and analytics service** built as part of the Xeno FDE Internship Assignment 2025.

## 🎯 Project Overview

This platform enables enterprise retailers to:
- **Connect multiple Shopify stores** via OAuth
- **Automatically ingest** customer, order, and product data
- **Isolate data** by tenant with complete multi-tenancy support
- **Analyze business metrics** through an interactive dashboard
- **Track data synchronization** with detailed audit logs
- **Handle webhooks** for real-time data updates

## 🏗️ Architecture

```
┌─────────────────────────────────────────────┐
│     Shopify Stores (OAuth Connected)        │
└────────────────┬────────────────────────────┘
                 │ GraphQL API Queries
    ┌────────────▼──────────┐
    │  Shopify Integration  │
    │  - Customers         │
    │  - Orders           │
    │  - Products         │
    └────────────┬─────────┘
                 │
     ┌───────────▼──────────┐
     │  Data Sync Service  │
     │  (Node-cron + Bull) │
     │  - Pagination       │
     │  - Error Handling   │
     │  - Webhook Listeners│
     └───────────┬──────────┘
                 │
    ┌────────────▼────────────────┐
    │   PostgreSQL Database       │
    │   - Multi-tenant Schema     │
    │   - Optimized Indexes       │
    │   - JSONB for Flexibility   │
    └────────────┬────────────────┘
                 │
    ┌────────────▼────────────────┐
    │   Express.js Backend API    │
    │   - Auth & JWT              │
    │   - Tenant Management       │
    │   - Analytics Endpoints     │
    │   - Sync Orchestration      │
    └────────────┬────────────────┘
                 │
         ┌───────▼──────┐
         │  Next.js     │
         │  Frontend    │
         │  Dashboard   │
         └──────────────┘
```

## 📁 Project Structure

```
Xeno_FDE/
├── backend/                    # Node.js + Express + Prisma
│   ├── src/
│   │   ├── index.ts           # Server entry point
│   │   ├── middleware/        # Auth, tenant, error handling
│   │   ├── routes/            # API endpoints (auth, tenants, analytics, sync)
│   │   ├── services/          # Shopify & data sync business logic
│   │   └── utils/             # Helper utilities
│   ├── prisma/
│   │   └── schema.prisma      # Multi-tenant database schema
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── frontend/                   # Next.js + React + Recharts
│   ├── app/
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Home page
│   │   ├── components/        # Reusable UI components
│   │   ├── lib/               # API client
│   │   └── store/             # Zustand state management
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   └── .env.example
│
├── docs/
│   ├── README.md              # This file
│   ├── SCHEMA.md              # Database schema documentation
│   ├── API.md                 # API endpoint reference
│   └── DEPLOYMENT.md          # Deployment guide
│
└── .gitignore
```

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ and npm/yarn
- **PostgreSQL** 13+ (local or Docker)
- **Shopify Partner Account** with test store

### Setup Instructions

#### 1. **Backend Setup**

```bash
cd backend

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
# Edit .env with your database URL and Shopify credentials

# Create database and run migrations
npx prisma migrate deploy

# Start server
npm run dev
# Server runs on http://localhost:5000
```

#### 2. **Frontend Setup**

```bash
cd frontend

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
# Edit .env with API URL (should be http://localhost:5000)

# Start dev server
npm run dev
# Frontend runs on http://localhost:3000
```

#### 3. **Access the Application**

- Navigate to `http://localhost:3000`
- Register a new account or login
- Connect your Shopify store using OAuth
- Dashboard automatically starts syncing data

## 🔌 Shopify Integration

### OAuth Flow
1. User initiates store connection
2. Redirected to Shopify OAuth consent
3. Access token stored securely in database
4. Automatic data sync begins via scheduled jobs

### Data Sync Strategy
- **Initial Sync**: Full data ingestion on store connection
- **Scheduled Sync**: Every 6 hours via node-cron
- **Webhook Sync**: Real-time updates on order/product changes
- **Error Handling**: Automatic retries with exponential backoff
- **Audit Logs**: Complete sync history with timestamps

### Shopify API Queries
- **Customers**: GraphQL query with pagination (100 per page)
- **Orders**: Full order data with line items and timestamps
- **Products**: Inventory, pricing, variants, and metadata

## 🗄️ Database Schema

### Core Tables
1. **Tenant** - Multi-tenant root model
   - `id`, `name`, `shopifyStoreUrl`, `shopifyAccessToken`
   - `adminId` (user who created tenant)
   - Indexes: store URL, isActive flag
   - Last sync timestamp tracking

2. **User** - Authentication & authorization
   - `id`, `email`, `passwordHash`, `firstName`, `lastName`
   - `lastLoginAt` tracking
   - Unique email constraint

3. **UserTenant** - Many-to-many relationship
   - User-Tenant mapping with role-based access
   - Roles: `viewer`, `editor`, `admin`

4. **Customer** - Shopify customer data
   - `shopifyCustomerId`, `email`, `phone`
   - `totalSpend`, `orderCount` for analytics
   - Indexed by: email, totalSpend, createdAt

5. **Order** - Shopify order data
   - `shopifyOrderId`, `customerId` (foreign key)
   - `totalPrice`, `status`, `financialStatus`
   - `lineItems` stored as JSON for flexibility
   - Indexes: status, processedAt, createdAt

6. **Product** - Shopify product data
   - `shopifyProductId`, `title`, `vendor`
   - `price`, `compareAtPrice`, `inventory`
   - `variants` stored as JSON
   - Index: status

7. **SyncLog** - Data sync audit trail
   - `dataType`, `status`, `recordsCount`
   - `duration`, `errorMessage`
   - Tracks all sync operations

8. **WebhookLog** - Webhook event audit trail
   - `eventType`, `status`, `payload`
   - Used for debugging and monitoring
   - Auto-cleanup after 7 days

## 📊 API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `GET /auth/me` - Get current user info

### Tenant Management
- `POST /tenants` - Create new tenant
- `GET /tenants` - List user's tenants
- `GET /tenants/:tenantId` - Get tenant details

### Analytics
- `GET /analytics/summary?tenantId=...` - Dashboard summary
- `GET /analytics/revenue-trends?tenantId=...&startDate=...&endDate=...` - Revenue over time
- `GET /analytics/orders-by-status?tenantId=...` - Order breakdown
- `GET /analytics/customer-growth?tenantId=...` - Customer growth over time

### Data Sync
- `POST /sync/trigger?tenantId=...` - Trigger manual sync
- `GET /sync/status?tenantId=...` - Get sync status and history

### Webhooks
- `POST /webhooks/:topic` - Shopify webhook receiver (HMAC verified)

## 🎨 Dashboard Features

### Summary Card
- Total customers, orders, revenue
- Key metrics at a glance
- Last sync timestamp

### Revenue Trends Chart
- Line chart of revenue over time
- Date range filtering
- Interactive tooltips

### Orders by Status
- Pie chart showing order distribution
- Completed vs. Pending vs. Cancelled
- Real-time percentages

### Top Customers
- Top 5 customers by total spend
- Email, order count, lifetime value
- Sortable table

### Customer Growth
- Cumulative customer growth over time
- Monthly cohort analysis
- Trend visualization

### Sync Status
- Last sync timestamp
- Recent sync history
- Error visibility and debugging

## 🔐 Security Features

- **JWT Authentication** - Secure token-based auth
- **Password Hashing** - Bcrypt with salt rounds
- **Multi-tenancy** - Complete data isolation
- **HMAC Verification** - Shopify webhook signature validation
- **Role-Based Access Control** - Admin, Editor, Viewer roles
- **SQL Injection Prevention** - Prisma parameterized queries
- **CORS Configuration** - Controlled cross-origin access
- **Environment Secrets** - Secure credential management

## 🚀 Deployment

### Deploy to Railway

```bash
# 1. Push code to GitHub
git add .
git commit -m "Initial commit"
git push origin main

# 2. Connect Railway to GitHub repo
# - Go to railway.app
# - Create new project
# - Connect GitHub repo
# - Add PostgreSQL plugin

# 3. Set environment variables in Railway
DATABASE_URL=<postgresql_connection>
SHOPIFY_API_KEY=<key>
SHOPIFY_API_SECRET=<secret>
JWT_SECRET=<secret>
WEBHOOK_SECRET=<secret>
NODE_ENV=production

# 4. Deploy frontend separately
# Option A: Deploy to Vercel
# - Connect frontend folder to Vercel
# - Set NEXT_PUBLIC_API_URL to Railway backend URL

# Option B: Deploy on same Railway instance
# - Use monorepo deployment
```

## 📈 Performance Optimizations

- **Database Indexing**: 15+ strategic indexes for query optimization
- **Pagination**: 100 records per page for API efficiency
- **Query Batching**: Parallel Promise.all() for analytics
- **JSON Storage**: Flexible JSONB for variants and line items
- **Caching**: Session storage in database (upgradeable to Redis)
- **Connection Pooling**: Prisma PrismaPool for DB connections

## 🛠️ Tech Stack

### Backend
- **Framework**: Express.js 4.18
- **ORM**: Prisma 5.7
- **Database**: PostgreSQL 13+
- **Authentication**: JWT + Bcrypt
- **Job Scheduling**: node-cron 3.0
- **HTTP Client**: Axios 1.6
- **TypeScript** 5.3

### Frontend
- **Framework**: Next.js 14
- **UI Library**: React 18
- **Charting**: Recharts 2.10
- **State Management**: Zustand 4.4
- **Styling**: Tailwind CSS 3.4
- **HTTP Client**: Axios 1.6
- **TypeScript** 5

### DevOps
- **Language**: TypeScript 5.3
- **Package Manager**: npm/yarn
- **Version Control**: Git
- **Deployment**: Railway/Render/Vercel
- **CI/CD Ready**: GitHub Actions compatible

## 📝 Known Limitations & Assumptions

1. **Single Instance**: Currently optimized for single-instance deployment
   - Future: Add Redis for multi-instance caching

2. **GraphQL Pagination**: Limited to 100 items per page
   - Shopify API constraint; mitigated with cursor pagination

3. **Webhook Async Processing**: Fire-and-forget model
   - Future: Add Bull queue for guaranteed delivery

4. **No Custom Events**: Cart abandoned, checkout started not implemented
   - Deferred complexity; can add via StorefrontAPI

5. **Read-Only Analytics**: Dashboard is read-only, no data modification
   - By design for data integrity

6. **Manual JWT Secret**: Not auto-rotated
   - Production: Implement secret rotation strategy

7. **Database Backups**: Manual backups required
   - Railway provides automatic backups (Railway standard)

## 🔄 Data Flow Diagram

```
User Registration
↓
Login (JWT Token)
↓
Create Tenant (Connect Store)
↓
OAuth → Shopify Access Token
↓
Initial Sync Triggered
├→ Fetch Customers (GraphQL)
├→ Fetch Orders (GraphQL)
└→ Fetch Products (GraphQL)
↓
Store in PostgreSQL
↓
Dashboard Displays Metrics
↓
Scheduled Sync Every 6 Hours
↓
Webhooks Update Real-Time Data
↓
SyncLog & WebhookLog Audit Trail
```

## 🧪 Testing Endpoints

### Sample cURL requests

```bash
# Register
curl -X POST http://localhost:5000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"pass123","firstName":"John","lastName":"Doe"}'

# Login
curl -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"pass123"}'

# Create Tenant
curl -X POST http://localhost:5000/tenants \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name":"My Store",
    "shopifyStoreUrl":"https://mystore.myshopify.com",
    "shopifyAccessToken":"shpat_...",
    "shopifyAppId":"app_..."
  }'

# Get Analytics Summary
curl http://localhost:5000/analytics/summary?tenantId=<tenant_id> \
  -H "Authorization: Bearer <token>"
```

## 🚨 Troubleshooting

### Database Connection Issues
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
Solution: Ensure PostgreSQL is running
```bash
# macOS
brew services start postgresql

# Windows (WSL)
sudo service postgresql start

# Or use Docker
docker run -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:15
```

### Missing Tables
```
Error: The table main.Session does not exist
```
Solution: Run migrations
```bash
npx prisma migrate deploy
```

### CORS Errors
Ensure backend is running on port 5000 and frontend `.env` has correct API URL

### Shopify OAuth Loop
If OAuth redirects infinitely:
1. Verify `SHOPIFY_API_KEY` and `SHOPIFY_API_SECRET`
2. Check Shopify app scopes match requirements
3. Run `npm run deploy` in Shopify CLI to update scopes

## 📞 Support & Contact

For issues or questions:
- Open an issue on GitHub
- Check [API.md](docs/API.md) for detailed endpoint documentation
- Review [DEPLOYMENT.md](docs/DEPLOYMENT.md) for deployment issues

## 📄 License

MIT License - See LICENSE file for details

## ✨ Future Enhancements

- [ ] Redis caching for performance
- [ ] Advanced cohort analysis
- [ ] Export to CSV/PDF reports
- [ ] Slack notifications for alerts
- [ ] Custom email digests
- [ ] Mobile app
- [ ] Real-time notifications via WebSockets
- [ ] Multi-currency support
- [ ] Role-based dashboards
- [ ] API rate limiting per tier

---

**Built with ❤️ for the Xeno FDE Internship 2025**
