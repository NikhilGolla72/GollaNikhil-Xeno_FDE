# 🚀 Next Steps: Xeno FDE Implementation Guide

Your full-stack Shopify analytics platform is now scaffolded and ready for development. Follow these steps to complete the project.

## Phase 2: Database & Environment Setup (⏳ IN PROGRESS)

### 1. Wait for npm install to complete
The backend and frontend npm dependencies are currently installing. Monitor the terminal for completion.

**Backend Status**: ✅ Complete (175 packages)
**Frontend Status**: ⏳ In Progress

### 2. PostgreSQL Database Setup
Once npm installs finish, set up your database:

**Option A: Local PostgreSQL**
```bash
# Install PostgreSQL from https://www.postgresql.org/download/
# Create database
createdb xeno_fde

# Update DATABASE_URL in backend/.env
DATABASE_URL="postgresql://username:password@localhost:5432/xeno_fde"
```

**Option B: Railway.app (Recommended for demo)**
```bash
# 1. Go to https://railway.app and sign up
# 2. Create new project → PostgreSQL
# 3. Copy the DATABASE_URL from the Variables tab
# 4. Paste into backend/.env
```

### 3. Run Prisma Migrations
```bash
cd backend
npx prisma migrate dev --name init

# This will:
# - Create all database tables
# - Generate Prisma Client
# - Run seed.ts to populate sample data
```

### 4. Verify Database Setup
```bash
# Open Prisma Studio to view data
npx prisma studio

# You should see:
# - 1 User (test@example.com)
# - 1 Tenant (Sample Store)
# - Sample Products, Customers, Orders
```

## Phase 3: Start Development Servers

### 1. Start Backend (Port 5000)
```bash
cd backend
npm run dev

# You should see:
# ✓ Server running on http://localhost:5000
# ✓ Database connected
# ✓ Cron jobs scheduled
```

### 2. Start Frontend (Port 3000)
```bash
cd frontend
npm run dev

# You should see:
# ✓ Ready on http://localhost:3000
# ✓ Compiled successfully
```

### 3. Test the App
Open http://localhost:3000 in your browser:
- Click "Login" to test auth flow
- Use `test@example.com` / `password123` (from seed data)
- View dashboard with sample analytics

## Phase 4: Frontend Components (Main Development Work)

These are the key pages/components you need to implement:

### A. Auth Pages (in `frontend/app`)
Create `auth/` folder:

```
auth/
├── login/
│   └── page.tsx          # Login form with email/password
├── register/
│   └── page.tsx          # Sign up form
└── layout.tsx            # Auth layout (centered card)
```

**Login Page Features:**
- Email & password input
- "Forgot password?" link (optional)
- "Sign up" link
- Error messages
- Loading state during submission
- Redirect to dashboard on success

**Register Page Features:**
- Email, password, confirm password, first name, last name inputs
- Validation (password match, email format)
- Terms & conditions checkbox (optional)
- "Already have account?" link
- Auto-login after registration

### B. Dashboard Page (in `frontend/app`)

```
dashboard/
├── page.tsx              # Main dashboard with summary
├── layout.tsx            # Dashboard layout with sidebar
├── analytics/
│   └── page.tsx          # Detailed analytics
├── orders/
│   └── page.tsx          # Orders table
├── customers/
│   └── page.tsx          # Customers list
└── tenants/
    └── page.tsx          # Manage Shopify stores
```

**Dashboard Summary Card:**
```
┌─────────────────────────────────┐
│  📊 Dashboard                   │
├─────────────────────────────────┤
│ Total Customers: 1,243          │
│ Total Orders: 5,678             │
│ Total Revenue: $125,430.50      │
│ Top Customer: John Doe ($5,234) │
└─────────────────────────────────┘
```

**Revenue Trends Chart:**
- Line chart showing daily revenue
- Recharts library
- Last 30 days
- Tooltip with exact values

**Orders by Status:**
- Pie or bar chart
- Pending, Processing, Shipped, Delivered, Cancelled
- Color-coded

**Customer Growth:**
- Line chart showing new customers per month
- Cohort analysis
- Retention indicators

### C. Tenant Management Page

```
tenants/
├── page.tsx              # List all tenant stores
├── [id]/
│   └── page.tsx          # Tenant details & settings
└── new/
    └── page.tsx          # Create new tenant (Shopify OAuth)
```

**Features:**
- List all connected Shopify stores
- Show store name, URL, last sync time
- Manual sync button
- Edit store settings
- Disconnect store (with confirmation)

### D. Navigation & Layout Components

**Components to create in `frontend/app/components/`:**

```
components/
├── Layout.tsx            # Main layout wrapper
├── Sidebar.tsx           # Navigation sidebar
├── Header.tsx            # Top header with logout
├── Card.tsx              # Reusable card component
├── Button.tsx            # Reusable button
├── Input.tsx             # Reusable input field
├── Form.tsx              # Form wrapper
├── Alert.tsx             # Error/success messages
├── Loading.tsx           # Loading spinner
├── charts/
│   ├── LineChart.tsx     # Revenue trends
│   ├── PieChart.tsx      # Orders by status
│   └── AreaChart.tsx     # Customer growth
├── tables/
│   ├── OrdersTable.tsx   # Orders listing
│   └── CustomersTable.tsx # Customers listing
└── forms/
    ├── LoginForm.tsx
    ├── RegisterForm.tsx
    └── CreateTenantForm.tsx
```

## Phase 5: Implement API Endpoints

The backend routes are already implemented, but you need to:

1. **Update API client** in `frontend/app/lib/api.ts`:
```typescript
// Add these methods:
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/me'),
};

export const analyticsAPI = {
  getSummary: (tenantId) => api.get(`/analytics/summary?tenantId=${tenantId}`),
  getRevenueTrends: (tenantId, days) => api.get(`/analytics/revenue-trends?tenantId=${tenantId}&days=${days}`),
  // ... etc
};
```

2. **Use in components**:
```typescript
// Example: Login component
const onSubmit = async (email: string, password: string) => {
  const response = await authAPI.login({ email, password });
  useAuthStore.setState({ token: response.data.token });
  router.push('/dashboard');
};
```

## Phase 6: Testing

### Test Checklist

- [ ] **Auth Flow**
  - [ ] Register new user
  - [ ] Login with credentials
  - [ ] View profile (GET /api/auth/me)
  - [ ] Token persists in localStorage
  - [ ] Auto-logout on token expiry

- [ ] **Tenant Management**
  - [ ] Create new tenant
  - [ ] List tenants
  - [ ] Switch between tenants
  - [ ] Data isolation (different customers/orders per tenant)

- [ ] **Analytics**
  - [ ] Dashboard summary loads correctly
  - [ ] Revenue chart displays data
  - [ ] Orders table shows data
  - [ ] Filtering works

- [ ] **Data Sync**
  - [ ] Manual sync button works
  - [ ] Webhook receives Shopify events
  - [ ] Data updates in real-time
  - [ ] Cron job runs every 6 hours

- [ ] **Error Handling**
  - [ ] Invalid credentials error
  - [ ] Network error handling
  - [ ] Form validation errors
  - [ ] Loading states show properly

## Phase 7: Shopify Integration (When You Get Credentials)

### 1. Register Shopify App
```
https://partners.shopify.com/
1. Create Partner account
2. Create custom app
3. Get: App ID, API Secret, Access Token
4. Generate: API Credentials
5. Set webhook URLs to your deployed backend
```

### 2. Update Environment
```bash
# backend/.env
SHOPIFY_API_KEY=xxx
SHOPIFY_API_SECRET=yyy
SHOPIFY_ACCESS_TOKEN=zzz
SHOPIFY_STORE_NAME=your-store
```

### 3. Test OAuth Flow
```
GET /api/auth/shopify/login → Redirect to Shopify
Shopify redirects back → /api/auth/shopify/callback
Your app creates Tenant with credentials
```

## Phase 8: Deployment (Final Step)

### Deploy to Railway.app
```bash
# 1. Sign up at railway.app
# 2. Connect GitHub repo
# 3. Create 2 projects:
#    - Backend service (Node.js)
#    - Frontend service (Node.js with Next.js)
# 4. Set environment variables
# 5. Deploy!

# Backend start command:
npm run build && npm start

# Frontend start command:
npm run build && npm start
```

### Verify Production
```bash
https://your-app.railway.app
- Test auth flow
- Create tenant
- View analytics
- Check data sync
```

## Debug & Troubleshooting

### Backend won't start?
```bash
# Check logs
npm run dev

# Common issues:
# 1. Database not accessible → Check DATABASE_URL
# 2. Port 5000 in use → Change PORT in .env
# 3. Missing .env file → Copy from .env.example
```

### Frontend won't compile?
```bash
# Check errors
npm run build

# Common issues:
# 1. Missing dependencies → npm install
# 2. TypeScript errors → Fix import paths
# 3. API_URL wrong → Check .env.local
```

### Data not syncing?
```bash
# Check sync logs
npx prisma studio
# Look at SyncLog table for errors

# Manual test
POST /api/sync/trigger/{tenantId}
```

## Commands Reference

```bash
# Backend
npm run dev              # Start dev server with hot reload
npm run build            # Compile TypeScript
npx prisma migrate dev   # Create/update database
npm run seed             # Seed database
npx prisma studio       # View database GUI

# Frontend
npm run dev              # Start dev server on port 3000
npm run build            # Build for production
npm run lint             # Check code quality

# Testing (coming soon)
npm test                 # Run unit tests
npm run test:e2e        # Run E2E tests
```

## Next Action Items (Priority Order)

1. ⏳ Wait for `npm install` to complete (running now)
2. ✅ Set up PostgreSQL database (local or Railway)
3. ✅ Run `npx prisma migrate dev` in backend
4. ✅ Start backend: `npm run dev` in backend/
5. ✅ Start frontend: `npm run dev` in frontend/
6. 🎨 Implement Auth pages (Login, Register)
7. 🎨 Implement Dashboard page with charts
8. 🎨 Implement Tenant management
9. 🧪 Test all features
10. 📱 Deploy to Railway.app

---

**Questions? Check:**
- `README.md` - Project overview & architecture
- `docs/API.md` - All API endpoints
- `docs/SCHEMA.md` - Database schema
- `SETUP.md` - Installation guide
- `ROADMAP.md` - Development timeline
