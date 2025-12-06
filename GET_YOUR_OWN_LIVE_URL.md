# 🚀 How to Get YOUR OWN Live Frontend Link

## The Vercel Link I Showed Was an EXAMPLE

The link `https://xeno-fde.vercel.app` is just a template name. **You need to deploy YOUR project** to get your own unique URL.

---

## ✅ Step-by-Step: Deploy YOUR Project

### Step 1: Push Code to GitHub (5 minutes)

```bash
# Open PowerShell in your project folder
cd c:\Users\golla\OneDrive\Desktop\Xeno_FDE

# Initialize Git
git init

# Add all files
git add .

# Commit
git commit -m "Xeno FDE - Data Analytics Application"

# Add GitHub remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/xeno-fde.git

# Push to GitHub
git branch -M main
git push -u origin main
```

**After this, you'll have:**
```
https://github.com/YOUR_USERNAME/xeno-fde
```

---

### Step 2: Deploy Frontend to Vercel (3 minutes)

1. **Go to https://vercel.com** (sign up with GitHub)

2. **Click "Add New" → "Project"**

3. **Select your GitHub repository** (`xeno-fde`)

4. **Configure Project:**
   - Framework: Next.js
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Start Command: `npm run start`

5. **Add Environment Variables:**
   - Name: `NEXT_PUBLIC_API_URL`
   - Value: `http://localhost:5000` (for now, update after backend deployed)

6. **Click "Deploy"**

7. **Wait 2-3 minutes...**

8. **Your URL will appear:**
   ```
   https://your-custom-name-abc123.vercel.app
   (Example: https://nikhil-xeno-fde.vercel.app)
   ```

---

### Step 3: Deploy Backend to Railway (3 minutes)

1. **Go to https://railway.app** (sign up with GitHub)

2. **Create New Project**

3. **Select "Deploy from GitHub repo"**

4. **Choose your repository**

5. **Configure:**
   - Root Directory: `backend`
   - Service Name: `xeno-backend`

6. **Add Environment Variables:**
   ```
   DATABASE_URL=postgresql://postgres:postgres123@127.0.0.1:5432/xeno_fde
   JWT_SECRET=your-super-secret-jwt-key-change-in-production
   JWT_EXPIRY=7d
   PORT=5000
   NODE_ENV=production
   SHOPIFY_API_VERSION=2024-01
   ```

7. **Click "Deploy"**

8. **Your backend URL will appear:**
   ```
   https://xeno-backend-production.railway.app
   ```

---

### Step 4: Update Frontend Environment Variable

After backend is deployed, update Vercel:

1. **Go to Vercel Dashboard → Your Project Settings**

2. **Go to "Environment Variables"**

3. **Update `NEXT_PUBLIC_API_URL`:**
   - Old: `http://localhost:5000`
   - New: `https://your-backend-url.railway.app`

4. **Redeploy** (automatic)

---

## ✨ Result: YOUR OWN LIVE URLS

After deployment, you'll have:

**Your Frontend (Unique URL):**
```
https://your-project-name.vercel.app
(Example: https://nikhil-xeno-fde.vercel.app)
```

**Your Backend (Unique URL):**
```
https://your-backend-name.railway.app
(Example: https://xeno-backend-prod.railway.app)
```

**Your GitHub:**
```
https://github.com/YOUR_USERNAME/xeno-fde
```

---

## 🧪 Test Sample Values

**For Local Testing (BEFORE deployment):**

Store Name: `Nikhil's Store`  
Store URL: `https://nikhils-store.myshopify.com`  
Access Token: `shpat_test_local_development_12345`  

Just copy-paste these for testing!

---

## 📋 Why Buttons Aren't Triggering

The issue might be:

1. **Backend not running** - Ensure `npm run dev` in backend folder
2. **API URL wrong** - Check `NEXT_PUBLIC_API_URL` in .env.local
3. **CORS issue** - Backend has CORS enabled (should work)
4. **Network error** - Check browser console (F12) for errors

**Quick test:**
```bash
# In browser console
fetch('http://localhost:5000/health').then(r => r.json()).then(console.log)
```

Should show: `{status: "OK", timestamp: "..."}`

---

## 🎯 Summary

| What | Value |
|------|-------|
| GitHub Repo | You create |
| Vercel URL | You deploy (unique) |
| Railway URL | You deploy (unique) |
| Test Token | `shpat_test_local_development_12345` |
| Local API | `http://localhost:5000` |

---

## 🚀 Quick Checklist

- [ ] Code pushed to GitHub (YOUR repo)
- [ ] Frontend deployed to Vercel (YOUR URL)
- [ ] Backend deployed to Railway (YOUR URL)
- [ ] Environment variables set in Vercel
- [ ] Backend URL updated in Vercel
- [ ] Both URLs working
- [ ] Can register & login
- [ ] Can submit store form

---

## 💡 Pro Tips

1. **Test locally first** before deploying
2. **Use the test token** I provided for testing
3. **Check browser console (F12)** for errors
4. **Check Network tab** to see API calls
5. **Wait for deployments** to complete (2-3 min each)
6. **Test health endpoint** first: `https://your-backend.railway.app/health`

---

**After following these steps, you'll have YOUR OWN fully working application with YOUR OWN unique live URLs! 🎉**

