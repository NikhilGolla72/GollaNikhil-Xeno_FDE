# Vercel Deployment Guide

## Prerequisites
- Vercel account (https://vercel.com)
- GitHub account with the project pushed
- Backend deployed (Railway recommended)

## Step 1: Push to GitHub

```bash
cd C:\Users\golla\OneDrive\Desktop\Xeno_FDE
git add -A
git commit -m "Fix: Frontend API URL configuration"
git push origin main
```

## Step 2: Deploy Frontend to Vercel

### Option A: Via Vercel CLI
```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy
cd frontend
vercel --prod
```

### Option B: Via Vercel Dashboard
1. Go to https://vercel.com/dashboard
2. Click "Add New" → "Project"
3. Import your GitHub repository: `https://github.com/NikhilGolla72/GollaNikhil-Xeno_FDE.git`
4. Configure:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`

### Environment Variables
Set these in Vercel project settings:

```
NEXT_PUBLIC_API_URL=https://your-railway-backend.railway.app
```

Replace `your-railway-backend` with your actual Railway backend URL.

## Step 3: Deploy Backend to Railway (Optional but Recommended)

1. Go to https://railway.app
2. Create new project
3. Connect GitHub repo
4. Add PostgreSQL database
5. Configure environment variables
6. Deploy

## Verification

After deployment:
1. Visit your Vercel URL: `https://your-project.vercel.app`
2. Login with test credentials
3. Try connecting a Shopify store
4. Verify data appears in dashboard

## Troubleshooting

- **CORS errors**: Update backend CORS configuration
- **API not found**: Check `NEXT_PUBLIC_API_URL` environment variable
- **Database connection**: Verify DATABASE_URL in backend
