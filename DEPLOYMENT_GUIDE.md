# 🚀 Deployment Guide

## Quick Start - Deploy in 10 Minutes

### Option 1: Deploy to Vercel (Recommended for Frontend)

**Frontend Deployment:**

1. Push your code to GitHub:
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/xeno-fde.git
git push -u origin main
```

2. Go to https://vercel.com and sign in with GitHub

3. Click "Add New..." → "Project"

4. Select your `xeno-fde` repository

5. Set Root Directory to `frontend`

6. Add Environment Variables:
   ```
   NEXT_PUBLIC_API_URL=https://your-backend.railway.app
   ```

7. Click Deploy! ✨

Your frontend will be live at something like: `https://xeno-fde.vercel.app`

---

### Option 2: Deploy Backend to Railway

1. Push code to GitHub (same as above)

2. Go to https://railway.app and sign in with GitHub

3. Click "Create a New Project" → "Deploy from GitHub repo"

4. Select your repository

5. Choose `backend` as the root directory

6. Add these Environment Variables:
   ```
   DATABASE_URL=postgresql://user:password@host:5432/xeno_fde
   JWT_SECRET=your-super-secret-jwt-key-12345
   JWT_EXPIRY=7d
   PORT=5000
   NODE_ENV=production
   SHOPIFY_API_VERSION=2024-01
   ```

7. Click Deploy!

Your backend will be live at something like: `https://xeno-fde.railway.app`

---

### Option 3: Deploy Both to Railway

Railway can host both frontend and backend in one project!

**Setup:**
1. Create a new Railway project
2. Add a PostgreSQL plugin
3. Create two services:
   - **Backend Service**: Deploy from GitHub (backend folder)
   - **Frontend Service**: Deploy from GitHub (frontend folder)

---

## Step-by-Step for Complete Deployment

### Prerequisites:
- GitHub account
- Vercel or Railway account
- PostgreSQL connection string (get from Railway)

### 1. Database Setup

Create a PostgreSQL database on Railway:

1. Create a Railway project
2. Add PostgreSQL plugin
3. Copy the connection string
4. Save it for later

**Database URL format:**
```
postgresql://USER:PASSWORD@HOST:PORT/DATABASE
```

### 2. Backend Deployment (Railway)

```bash
cd backend
```

Create a `Procfile` in backend folder:
```
web: npm run build && npm start
```

Environment variables for Railway:
```
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret-key-here
JWT_EXPIRY=7d
SHOPIFY_API_VERSION=2024-01
NODE_ENV=production
PORT=5000
```

### 3. Frontend Deployment (Vercel)

Environment variables for Vercel:
```
NEXT_PUBLIC_API_URL=https://your-backend-url.railway.app
```

### 4. Update Frontend API URL

After deploying backend, update `frontend/app/lib/api.ts`:

```typescript
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
```

---

## Verify Deployment

### Test Backend:
```bash
curl https://your-backend.railway.app/health
# Should return: {"status":"OK","timestamp":"2025-12-06T..."}
```

### Test Frontend:
```
https://your-frontend.vercel.app
```

Should show login page ✅

### Test Login Flow:
1. Register new account
2. Login
3. Connect Shopify store
4. View dashboard

---

## Common Issues

### "Cannot find module" Error
- Make sure build command is correct
- Check that TypeScript compiles: `npm run build`

### Database Connection Error
- Verify DATABASE_URL is correct
- Check PostgreSQL is accessible
- Run migrations: `npx prisma migrate deploy`

### API 404 Errors
- Check NEXT_PUBLIC_API_URL is set correctly
- Backend URL should be: `https://domain.railway.app` (no trailing slash)
- Update frontend env if backend URL changes

### CORS Errors
- Backend already has CORS enabled
- Check frontend API URL matches backend domain

---

## Production Checklist

- [ ] Database on Railway/AWS/DigitalOcean
- [ ] Backend deployed
- [ ] Frontend deployed
- [ ] Environment variables set correctly
- [ ] JWT_SECRET is strong and unique
- [ ] Database migrations ran successfully
- [ ] Health endpoint returns 200
- [ ] Login/Register works
- [ ] Can create tenant
- [ ] Can fetch analytics

---

## Monitoring & Logs

### Railway:
- Dashboard shows logs in real-time
- Check "Logs" tab for errors
- Check "Deployments" for deployment history

### Vercel:
- View logs in Vercel dashboard
- Check "Deployments" tab
- "Overview" shows performance metrics

---

## Scaling Tips

### When you need more power:

1. **Database**: Upgrade to managed PostgreSQL service
2. **Backend**: Enable horizontal scaling on Railway
3. **Frontend**: Already CDN-distributed on Vercel
4. **Caching**: Add Redis for performance
5. **Queue**: Add Bull for async jobs

---

## Cost Estimate

| Service | Free Tier | Paid |
|---------|-----------|------|
| Vercel Frontend | ✅ Unlimited | $20/mo |
| Railway Backend | ✅ $5/mo | $5+ pay-as-you-go |
| Railway Postgres | ✅ $15/mo | $15+ |
| **Total** | ~$20/month | $40+/month |

---

## Next Steps

1. Push code to GitHub
2. Deploy to Vercel (frontend)
3. Deploy to Railway (backend + database)
4. Update environment variables
5. Test all flows
6. Share your live URL! 🎉

---

**Your Live App URL:**
```
Frontend: https://your-app.vercel.app
Backend API: https://your-api.railway.app
```

Good luck! 🚀

