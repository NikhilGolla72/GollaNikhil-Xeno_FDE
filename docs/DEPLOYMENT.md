# Deployment Guide

## Deployment Architecture

```
┌─────────────────────────────────────────────┐
│         GitHub Repository                   │
│  (Source Code + Actions CI/CD)              │
└────────────────┬────────────────────────────┘
                 │
    ┌────────────┴────────────┐
    │                         │
    ▼                         ▼
┌─────────────────┐   ┌──────────────────┐
│  Railway (API)  │   │  Vercel (Frontend)
│  - Node.js      │   │  - Next.js       │
│  - PostgreSQL   │   │  - React         │
└─────────────────┘   └──────────────────┘
```

---

## Option 1: Deploy to Railway (Recommended)

Railway offers simple deployment with built-in PostgreSQL support.

### Backend Deployment

#### Step 1: Create Railway Account
1. Go to [railway.app](https://railway.app)
2. Sign up with GitHub
3. Create new project

#### Step 2: Add PostgreSQL Database

```bash
# In Railway dashboard
1. New → Database → PostgreSQL
2. Note the DATABASE_URL
3. Copy to your clipboard
```

#### Step 3: Configure Backend Service

```bash
# In Railway dashboard
1. New → GitHub Repo (connect your repo)
2. Select main branch
3. Set Root Directory: ./backend
4. Environment Variables:
```

**Environment Variables to Set:**

```
DATABASE_URL=postgresql://user:password@host:5432/dbname
NODE_ENV=production
SHOPIFY_API_KEY=your_api_key
SHOPIFY_API_SECRET=your_api_secret
SHOPIFY_API_VERSION=2024-01
JWT_SECRET=generate_secure_random_string_here
JWT_EXPIRY=7d
WEBHOOK_SECRET=generate_secure_random_string_here
PORT=5000
```

#### Step 4: Deploy

```bash
# Railway will automatically:
# 1. Detect Node.js project
# 2. Run: npm ci && npm run build
# 3. Run: npm start
# 4. Expose on public domain

# Monitor logs in Railway dashboard
```

---

### Frontend Deployment (Option A: Vercel)

#### Step 1: Deploy to Vercel

```bash
# Method 1: CLI
npm i -g vercel
cd frontend
vercel --prod

# Method 2: GitHub Integration
# 1. Go to vercel.com
# 2. Connect GitHub
# 3. Select repo and frontend folder
# 4. Deploy
```

#### Step 2: Set Environment Variables

In Vercel dashboard → Settings → Environment Variables:

```
NEXT_PUBLIC_API_URL=https://your-railway-api-domain.railway.app
NEXTAUTH_SECRET=generate_random_string
NEXTAUTH_URL=https://your-vercel-frontend-domain.vercel.app
```

---

### Frontend Deployment (Option B: Railway Monorepo)

Deploy both backend and frontend in one Railway project.

#### Step 1: Configure Services

```bash
# In Railway dashboard
# Create two services:
# 1. API (backend folder)
# 2. Web (frontend folder)
```

#### Step 2: Link Services

```bash
# Set frontend env var to point to backend:
# NEXT_PUBLIC_API_URL=${{ services.api.public.URL }}
# (Railway variable interpolation)
```

---

## Option 2: Deploy to Render

Render offers similar simplicity to Railway.

### Backend

```bash
# 1. Create Render account (render.com)
# 2. Connect GitHub
# 3. Create New → Web Service
# 4. Select repository
# 5. Root directory: backend
# 6. Build: npm ci && npm run build
# 7. Start: npm start
# 8. Add PostgreSQL database
# 9. Set all environment variables
# 10. Deploy
```

### Frontend

```bash
# Create separate Static Site for frontend
# Or use Vercel (simpler for Next.js)
```

---

## Option 3: Deploy to Heroku (Legacy)

Heroku now charges for apps. Not recommended for this project.

---

## Post-Deployment Checklist

- [ ] Health check endpoint returns 200
  ```bash
  curl https://your-api-domain/health
  ```

- [ ] Database migrations ran successfully
  ```bash
  # Verify in Railway dashboard logs
  npx prisma migrate deploy ✓
  ```

- [ ] Environment variables all set
  ```bash
  # Test JWT token generation
  curl -X POST https://your-api/auth/register \
    -H "Content-Type: application/json" \
    -d '{"email":"test@example.com","password":"test123"}'
  ```

- [ ] CORS configured correctly
  ```bash
  # Test from frontend domain
  # Should not see CORS errors in browser console
  ```

- [ ] Webhooks receiver working
  ```bash
  # Test with Shopify CLI:
  shopify app webhook trigger --topic orders/create
  ```

- [ ] Frontend can reach API
  ```bash
  # Open frontend in browser
  # Network tab should show successful API calls
  ```

---

## SSL/HTTPS

- **Railway**: Automatic SSL certificate via railway.app domain
- **Vercel**: Automatic SSL certificate via vercel.app domain
- **Custom Domain**: 
  ```bash
  # Add DNS records in your domain registrar
  # Point to Railway/Vercel nameservers
  # SSL auto-provisioned
  ```

---

## Database Backups

### Railway Built-in Backups
```bash
# PostgreSQL plugin includes:
# - Daily automated backups
# - 7-day retention
# - One-click restore in dashboard
```

### Manual Backup
```bash
# Download backup from Railway dashboard
# Or use pg_dump:
pg_dump -h host -U user dbname > backup.sql

# Restore:
psql -h host -U user dbname < backup.sql
```

---

## Monitoring & Logs

### Railway Dashboard
```
Deployments → Logs
- Real-time application logs
- Error tracking
- Performance metrics
```

### Useful Log Commands
```bash
# SSH into Railway container
railway shell

# View logs
railway logs

# Monitor database
railway shell postgres
\dt  -- list tables
SELECT COUNT(*) FROM "User";
```

---

## Scaling Considerations

### Vertical Scaling
```bash
# Railway: Increase instance size in dashboard
# Costs increase linearly with resources
```

### Horizontal Scaling
```bash
# Currently: Single instance
# Future: Add load balancer + multiple instances
# Use Redis for session sharing
```

### Database Scaling
```bash
# Current: Shared PostgreSQL
# Production: Dedicated database instance
# Add connection pooling (PgBouncer)
# Consider read replicas for analytics
```

---

## CI/CD Pipeline

### GitHub Actions Example

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to Railway
        env:
          RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}
        run: |
          npm i -g @railway/cli
          railway up --service backend
```

---

## Disaster Recovery

### Worst Case Scenario

If services go down:

1. **Database Backup Restore**
   ```bash
   # Railway auto-restores from daily backup
   # Or restore manually from backup file
   ```

2. **Code Recovery**
   ```bash
   # GitHub always has latest code
   # Simply re-deploy from GitHub
   ```

3. **Environment Variables**
   ```bash
   # Keep backup of .env in secure location
   # Restore to new instance
   ```

---

## Performance Optimization for Production

### 1. Enable Database Query Caching
```typescript
// backend/src/lib/cache.ts
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
```

### 2. Add Redis for Session Storage
```bash
# Install Redis add-on in Railway
# Update Prisma session adapter
```

### 3. Enable Frontend Caching
```javascript
// next.config.js
module.exports = {
  headers: () => [
    {
      source: '/api/:path*',
      headers: [
        { key: 'Cache-Control', value: 'no-cache' }
      ]
    }
  ]
};
```

### 4. Enable API Response Compression
```typescript
// backend/src/index.ts
import compression from 'compression';
app.use(compression());
```

---

## Cost Estimation (Monthly)

### Railway
```
PostgreSQL Database: $12-50
Node.js Service:     $5-50 (pay-as-you-go)
Total:               $17-100/month
```

### Vercel (Frontend)
```
Next.js Deployment:  Free (hobby tier)
Or Pro:              $20/month
```

### Total Monthly Cost: **$17-120**

---

## Troubleshooting Deployment

### Issue: Build Fails
```bash
# Check logs in Railway dashboard
# Common causes:
# 1. Missing environment variables
# 2. Database not accessible
# 3. Syntax errors in code

# Fix:
git push origin main  # Trigger rebuild
```

### Issue: Database Migration Fails
```bash
# SSH into Railway
railway shell

# Check database
psql -d $DATABASE_URL
\dt  -- list tables

# Manual migration
npx prisma migrate deploy
```

### Issue: API Timeout
```bash
# Check instance logs
railway logs

# Increase timeout in Railway settings
# Or scale up instance size
```

### Issue: CORS Errors from Frontend
```bash
# Verify NEXT_PUBLIC_API_URL is correct
# Check backend CORS configuration
# Restart frontend deployment
```

---

## Next Steps

1. Set up monitoring alerts (Email, Slack)
2. Configure automatic backups
3. Plan for data retention policies
4. Set up CDN for static assets
5. Implement rate limiting
6. Add authentication rate limiting

---

## Additional Resources

- [Railway Docs](https://docs.railway.app/)
- [Vercel Docs](https://vercel.com/docs)
- [Prisma Deployment](https://www.prisma.io/docs/guides/other/troubleshooting-orm/help-articles/databases#deployment)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
