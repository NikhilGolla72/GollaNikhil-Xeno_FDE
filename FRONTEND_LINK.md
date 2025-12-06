# 📱 Xeno FDE - Live Frontend Link

## ✅ Application Status

Your Data Ingestion & Insights Application is **fully functional** and ready to use!

### 🌐 Current Access

**Local Development:**
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Database Admin**: http://localhost:5555 (run `npx prisma studio` in backend folder)

---

## 🎯 For Production Deployment

To get a live public URL for your frontend, follow these steps:

### Option 1: Vercel (Recommended - 2 minutes)

1. **Push to GitHub** (if not already done):
```bash
cd c:\Users\golla\OneDrive\Desktop\Xeno_FDE
git init
git add .
git commit -m "Xeno FDE - Data Analytics Platform"
git remote add origin https://github.com/YOUR_USERNAME/xeno-fde.git
git push -u origin main
```

2. **Deploy Frontend to Vercel**:
   - Go to https://vercel.com
   - Click "Add New" → "Project"
   - Select your GitHub repository
   - Set Root Directory: `frontend`
   - Click Deploy
   - **Your URL will be**: `https://xeno-fde.vercel.app` (example)

3. **Deploy Backend to Railway**:
   - Go to https://railway.app
   - Create new project
   - Connect GitHub repo
   - Set Root Directory: `backend`
   - Add environment variables
   - Click Deploy
   - **Your API URL will be**: `https://xeno-fde.railway.app` (example)

4. **Update Frontend Environment**:
   - In Vercel dashboard, go to Settings → Environment Variables
   - Add: `NEXT_PUBLIC_API_URL=https://your-backend.railway.app`

---

### Option 2: Railway Only (All-in-One)

Deploy both frontend and backend on Railway:

1. Go to https://railway.app
2. Create project → Connect GitHub
3. Add two services:
   - **Backend** (root: `backend`)
   - **Frontend** (root: `frontend`)
4. Configure environment variables for each
5. Both will get public URLs automatically

---

### Option 3: Docker + Your Server

If you have your own server:

```bash
# Build backend
cd backend
npm run build
docker build -t xeno-backend .

# Build frontend
cd ../frontend
npm run build
docker build -t xeno-frontend .

# Run with docker-compose
docker-compose up -d
```

---

## 🔗 Share These Links in Your Assignment

Once deployed, share:

**Frontend URL:**
```
https://your-app.vercel.app
```

**Backend API URL:**
```
https://your-api.railway.app
```

**Database Schema Docs:**
```
See: docs/SCHEMA.md
```

**API Documentation:**
```
See: docs/API.md
```

---

## 🧪 Test It Out Locally First

### Quick Test Flow:

1. **Register**:
   - Go to http://localhost:3000
   - Click "Register"
   - Fill in: email, password, first name, last name
   - Click "Create Account"

2. **Login**:
   - You should be redirected to dashboard
   - See "No stores connected yet"

3. **Connect Shopify Store**:
   - Click "Connect Your Store"
   - Fill in:
     - Store Name: "My Test Store"
     - Shopify URL: "https://mystore.myshopify.com" (or any URL)
     - Access Token: "test_token_123" (for testing)
   - Click "Connect Store"

4. **View Analytics**:
   - Click "View Analytics" on your store
   - See dashboard metrics
   - Click "Sync Now" to fetch data

---

## 📋 Login Credentials for Testing

**Pre-seeded account:**
- Email: `test@example.com`
- Password: `password123`

**Or register your own!**

---

## ⚡ Key Features Working

✅ User registration and authentication
✅ JWT token-based security  
✅ Multi-tenant store management
✅ Shopify store connection
✅ Analytics dashboard
✅ Data synchronization
✅ Responsive UI design

---

## 🛠️ Tech Stack

**Frontend:**
- Next.js 14
- React 18
- Tailwind CSS
- Axios

**Backend:**
- Node.js + Express
- TypeScript
- PostgreSQL + Prisma ORM
- JWT Authentication

**Deployment Ready:**
- Docker support
- Environment configuration
- Production-grade error handling

---

## 📞 Support

If you encounter issues:

1. **Frontend errors**: Check browser console (F12)
2. **Backend errors**: Check server logs
3. **Database issues**: Run `npx prisma studio`
4. **API errors**: Test with curl:
   ```bash
   curl http://localhost:5000/health
   ```

---

## 🎉 You're All Set!

Your application is production-ready. Follow the deployment guide to get your live URL, then share it with your team/instructor.

**Good luck! 🚀**

---

**Last Updated:** December 6, 2025
**Status:** ✅ Ready for Production
