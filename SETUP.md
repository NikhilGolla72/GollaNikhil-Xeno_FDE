# Setup & Installation Guide

## 📋 System Requirements

- **Node.js**: v18.20 or higher
- **npm** or **yarn**: Latest version
- **PostgreSQL**: v13 or higher
- **Git**: For version control
- **Shopify Partner Account**: For store access

## 🔍 Check Prerequisites

```bash
node --version    # Should be v18+
npm --version     # Should be 9+
psql --version    # Should be 13+
```

## 🗄️ Database Setup

### Option 1: Local PostgreSQL

```bash
# macOS (Homebrew)
brew install postgresql@15
brew services start postgresql@15

# Windows (WSL)
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib
sudo service postgresql start

# Linux (Ubuntu/Debian)
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib
sudo service postgresql start

# Create database and user
sudo -u postgres psql
CREATE DATABASE xeno_fde;
CREATE USER xeno_user WITH PASSWORD 'xeno_password_123';
GRANT ALL PRIVILEGES ON DATABASE xeno_fde TO xeno_user;
\q
```

### Option 2: Docker PostgreSQL

```bash
docker run --name xeno_postgres \
  -e POSTGRES_PASSWORD=xeno_password_123 \
  -e POSTGRES_DB=xeno_fde \
  -p 5432:5432 \
  -d postgres:15

# Verify
docker ps | grep xeno_postgres
```

### Option 3: Cloud Database (Skip local setup)

For Railway/Render deployment, they provide PostgreSQL automatically.

---

## 🚀 Backend Installation

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

### Configure .env

Edit `backend/.env`:

```
# Database (use the connection string from your setup)
DATABASE_URL="postgresql://xeno_user:xeno_password_123@localhost:5432/xeno_fde?schema=public"

# Shopify (get from Shopify Partner Dashboard)
SHOPIFY_API_KEY=your_api_key_here
SHOPIFY_API_SECRET=your_api_secret_here
SHOPIFY_API_VERSION=2024-01

# JWT & Security
JWT_SECRET=generate_a_secure_random_string_min_32_chars
JWT_EXPIRY=7d
WEBHOOK_SECRET=another_secure_random_string_min_32_chars

# Server
PORT=5000
NODE_ENV=development
```

### Initialize Database

```bash
# Create schema and tables
npx prisma migrate dev --name init

# Or use production migration
npx prisma migrate deploy

# Seed test data (optional)
npm run seed
```

### Verify Database

```bash
# Connect to database
psql -U xeno_user -d xeno_fde -h localhost

# List tables
\dt

# Check user table
SELECT COUNT(*) FROM "User";

# Exit
\q
```

### Start Backend Server

```bash
# Development mode (with hot reload)
npm run dev

# You should see:
# 🚀 Server running on port 5000
# 📊 Environment: development
```

---

## 🎨 Frontend Installation

```bash
# In new terminal, navigate to frontend
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

### Configure .env

Edit `frontend/.env`:

```
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXTAUTH_SECRET=generate_another_secure_random_string_min_32_chars
NEXTAUTH_URL=http://localhost:3000
```

### Start Frontend Server

```bash
npm run dev

# You should see:
# ▲ Next.js 14.x ready in X ms
# - Local: http://localhost:3000
```

---

## ✅ Verify Installation

### 1. Health Check

```bash
# Terminal 1: Backend health
curl http://localhost:5000/health

# Should return:
# {"status":"OK","timestamp":"2024-01-15T..."}
```

### 2. Frontend Home Page

```bash
# Open browser
http://localhost:3000

# You should see:
# - Xeno FDE Platform heading
# - Login and Register buttons
# - Feature cards
```

### 3. User Registration

```bash
# Go to http://localhost:3000/auth/register
# Or use curl:

curl -X POST http://localhost:5000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email":"test@example.com",
    "password":"SecurePassword123!",
    "firstName":"John",
    "lastName":"Doe"
  }'

# Should return:
# {
#   "user": {...},
#   "token": "eyJ..."
# }
```

### 4. Login

```bash
curl -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email":"test@example.com",
    "password":"SecurePassword123!"
  }'
```

---

## 🛒 Shopify Store Setup

### 1. Create Shopify Partner Account

1. Go to [partners.shopify.com](https://partners.shopify.com)
2. Sign up or login
3. Create development store

### 2. Create Shopify App

1. Go to Dev Dashboard
2. Apps → Create an app
3. App name: "Xeno FDE"
4. Select "Public" or "Custom" app

### 3. Configure App Scopes

Navigate to Configuration → Admin API scopes

**Required Scopes:**

```
read_customers
read_orders
read_products
read_shop
write_webhook_subscriptions
read_webhook_subscriptions
```

### 4. Get Credentials

In Admin API Credentials:

```
API Key: copy_this_value
API Secret: copy_this_value_and_keep_secret
```

### 5. Update Backend .env

```
SHOPIFY_API_KEY=paste_api_key_here
SHOPIFY_API_SECRET=paste_api_secret_here
```

### 6. Create Test Store

1. Partners dashboard → Stores
2. Create development store
3. Add dummy products, customers, orders

---

## 🧪 Test the Full Flow

### 1. Register User in Frontend

```
http://localhost:3000
→ Click "Register"
→ Enter email, password
→ Submit
```

### 2. Connect Shopify Store

```
→ Dashboard: "Connect Store"
→ Enter store URL: https://your-test-store.myshopify.com
→ Paste access token (get from Shopify CLI or manually)
→ Submit
```

### 3. View Analytics Dashboard

```
→ Dashboard loads with:
  - Total customers, orders, revenue
  - Charts and metrics
  - Recent sync history
```

### 4. Trigger Data Sync

```
→ Click "Sync Now"
→ Watch sync logs populate
→ Data appears in dashboard
```

---

## 🔐 Generate Secure Secrets

```bash
# Generate JWT_SECRET
openssl rand -base64 32

# Generate WEBHOOK_SECRET
openssl rand -base64 32

# On Windows (PowerShell):
[Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes((New-Guid).ToString())) | Substring 0, 32
```

---

## 📁 Project Structure After Setup

```
Xeno_FDE/
├── backend/
│   ├── node_modules/
│   ├── src/
│   ├── prisma/
│   ├── dist/          # Will be created by npm run build
│   ├── package.json
│   ├── .env           # Created from .env.example
│   └── tsconfig.json
│
├── frontend/
│   ├── node_modules/
│   ├── app/
│   ├── .next/         # Will be created by npm run dev
│   ├── package.json
│   ├── .env           # Created from .env.example
│   └── tsconfig.json
│
├── docs/
│   ├── README.md
│   ├── API.md
│   ├── SCHEMA.md
│   └── DEPLOYMENT.md
│
└── .git/
```

---

## 🚨 Troubleshooting Setup

### Issue: "Cannot find module 'express'"

```bash
cd backend
npm install
# Ensure node_modules is not in .gitignore
```

### Issue: "Database connection refused"

```bash
# Check PostgreSQL is running
psql -U xeno_user -d xeno_fde -h localhost

# Or with Docker:
docker ps | grep postgres
docker logs xeno_postgres
```

### Issue: "Error: ENOENT: no such file or directory, open '.env'"

```bash
cd backend
cp .env.example .env

cd ../frontend
cp .env.example .env
```

### Issue: "Port 5000 already in use"

```bash
# Find process on port 5000
lsof -i :5000

# Kill it
kill -9 <PID>

# Or change PORT in .env
PORT=5001
```

### Issue: "Port 3000 already in use"

```bash
# Same as above
lsof -i :3000
kill -9 <PID>
```

### Issue: "next: command not found"

```bash
cd frontend
npm install
# Or use npx
npx next dev
```

### Issue: Prisma type errors

```bash
# Regenerate Prisma client
npx prisma generate

# And/or
npx prisma db push
```

---

## 📚 Useful Commands Reference

### Backend Commands

```bash
cd backend

# Start development
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Prisma commands
npx prisma studio          # Open Prisma Studio (GUI)
npx prisma migrate dev     # Create migration
npx prisma migrate deploy  # Apply migrations
npx prisma db push        # Sync schema to DB
npx prisma generate       # Generate Prisma client
npm run seed              # Seed test data
```

### Frontend Commands

```bash
cd frontend

# Start development
npm run dev

# Build for production
npm run build

# Start production
npm start

# Lint code
npm run lint
```

### Database Commands

```bash
# Connect via psql
psql -U xeno_user -d xeno_fde -h localhost

# Common psql commands
\dt                    # List tables
\d <table_name>        # Describe table
SELECT * FROM "User";  # Query users
\q                     # Quit
```

---

## 🔄 Development Workflow

### Terminal 1: Backend

```bash
cd backend
npm run dev
# Watches for file changes, auto-reloads
```

### Terminal 2: Frontend

```bash
cd frontend
npm run dev
# Watches for file changes, auto-reloads
```

### Terminal 3: Database (optional)

```bash
cd backend
npx prisma studio
# Opens http://localhost:5555
# Visual database editor
```

### Make Changes

1. Edit files in `backend/src/` or `frontend/app/`
2. Servers auto-reload
3. Refresh browser to see changes
4. Check console for errors

---

## 🎉 You're Ready!

Congratulations! Your Xeno FDE development environment is fully set up.

### Next Steps:

1. ✅ Test user registration and login
2. ✅ Connect a Shopify store
3. ✅ Trigger data sync
4. ✅ View analytics dashboard
5. ✅ Explore the codebase
6. ✅ Read through API documentation
7. ✅ Plan deployment strategy

---

## 📞 Need Help?

- Check [README.md](../README.md) for overview
- Review [API.md](../docs/API.md) for endpoint details
- See [SCHEMA.md](../docs/SCHEMA.md) for database structure
- Read [DEPLOYMENT.md](../docs/DEPLOYMENT.md) for production setup

Happy coding! 🚀
