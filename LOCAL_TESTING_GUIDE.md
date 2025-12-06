# 🧪 Local Testing Guide with Sample Token

## ✅ Everything is Running

- ✅ Backend: http://localhost:5000 (running)
- ✅ Frontend: http://localhost:3000 (running)
- ✅ Database: PostgreSQL connected

---

## 🔑 Sample Test Token (Use This!)

```
shpat_test_local_development_12345
```

**Copy and paste this token when testing.**

---

## 📋 Complete Test Flow

### Step 1: Register New Account (1 minute)

1. Go to http://localhost:3000
2. Click **"Register"** button
3. Fill in the form:
   ```
   First Name: Nikhil
   Last Name: Golla
   Email: nikhil@test.com
   Password: Test123!
   ```
4. Click **"Create Account"** button
5. Should redirect to dashboard automatically

**Expected Result:**
- ✅ Account created
- ✅ JWT token received
- ✅ Redirected to dashboard
- ✅ See "No stores connected yet" message

---

### Step 2: Connect Shopify Store (1 minute)

1. On dashboard, click **"Connect Your Store"** button
2. Fill in the form with these exact values:
   ```
   Store Name: Nikhil's Store
   Shopify Store URL: https://nikhils-store.myshopify.com
   Access Token: shpat_test_local_development_12345
   ```
3. Click **"Connect Store"** button
4. Should see success message and redirect back to dashboard

**Expected Result:**
- ✅ Store appears on dashboard
- ✅ Shows "Nikhil's Store"
- ✅ Shows "Active" status
- ✅ Has "View Analytics" button

---

### Step 3: View Analytics Dashboard (1 minute)

1. On dashboard, click **"View Analytics"** button on your store
2. Should see analytics page with 6 metrics:
   ```
   👥 Total Customers: 0
   📦 Total Orders: 0
   💰 Total Revenue: $0
   📊 Avg Order Value: $0
   🔄 Returning Customers: 0
   ✨ New Customers: 0
   ```
3. Click **"Sync Now"** button (will show success message)
4. Metrics will refresh

**Expected Result:**
- ✅ Analytics page loads
- ✅ All 6 metrics display
- ✅ Sync button works
- ✅ Redirects back to dashboard

---

## 🧪 If Buttons Are NOT Working

### Troubleshooting Steps

**Step 1: Check Backend is Running**
```bash
# In your terminal, check if you see:
# 🚀 Server running on port 5000
# 📊 Environment: development
```

If not running:
```bash
cd c:\Users\golla\OneDrive\Desktop\Xeno_FDE\backend
npm run dev
```

**Step 2: Check Frontend Console**
1. Open http://localhost:3000
2. Press `F12` to open Developer Tools
3. Go to **"Console"** tab
4. Look for any red error messages
5. Take a screenshot and share if there are errors

**Step 3: Test API Manually**
1. Open http://localhost:3000
2. Press `F12` → Go to **"Console"**
3. Paste this command:
```javascript
fetch('http://localhost:5000/health')
  .then(r => r.json())
  .then(d => console.log('SUCCESS:', d))
  .catch(e => console.log('ERROR:', e.message))
```
4. Press Enter
5. Should see: `{status: "OK", timestamp: "..."}`

**Step 4: Check Network Tab**
1. Press `F12` → Go to **"Network"** tab
2. Try to submit a form
3. Look for API requests
4. Check if they're being sent to `http://localhost:5000`
5. Check response status (should be 200-201, not 404)

---

## 📝 Pre-filled Sample Data

If you want to test quickly, use these exact values:

### For Account Registration
```
First Name:    Nikhil
Last Name:     Golla
Email:         nikhil@test.com
Password:      Test123!
```

### For Store Connection
```
Store Name:    Nikhil's Store
Store URL:     https://nikhils-store.myshopify.com
Access Token:  shpat_test_local_development_12345
```

### Alternative Test Values
```
Store Name:    Test Store #1
Store URL:     https://test-store-1.myshopify.com
Access Token:  shpat_test_local_development_12345

Store Name:    Test Store #2
Store URL:     https://test-store-2.myshopify.com
Access Token:  shpat_test_local_development_12345
```

---

## ✅ Testing Checklist

Mark these as you complete:

- [ ] Backend running (see port 5000 message)
- [ ] Frontend running (see port 3000 message)
- [ ] Can access http://localhost:3000
- [ ] Registration page loads
- [ ] Can fill registration form
- [ ] "Create Account" button submits
- [ ] Dashboard loads after registration
- [ ] "Connect Your Store" button visible
- [ ] Can fill store connection form
- [ ] "Connect Store" button submits
- [ ] Store appears on dashboard
- [ ] Can click "View Analytics"
- [ ] Analytics page loads with 6 metrics
- [ ] "Sync Now" button works
- [ ] No red errors in browser console

---

## 🔍 Common Issues & Solutions

### Issue: "Missing required fields"
**Solution:** 
- Check all fields are filled
- Store URL must be like: `https://xxx.myshopify.com`
- Access Token must be: `shpat_test_local_development_12345`

### Issue: "Tenant already exists for this store"
**Solution:**
- You already added this store
- Use a different store URL or delete from database first
- Or change the URL slightly: `https://test-store-2.myshopify.com`

### Issue: Button doesn't respond
**Solution:**
- Check backend is running on :5000
- Check browser console for errors (F12)
- Check Network tab to see if request is being sent
- Refresh page (Ctrl+R)
- Clear browser cache (Ctrl+Shift+Delete)

### Issue: "Cannot connect to backend"
**Solution:**
```bash
# Kill any process on 5000
# Then restart:
cd c:\Users\golla\OneDrive\Desktop\Xeno_FDE\backend
npm run dev
```

### Issue: Page shows blank/white
**Solution:**
- Press F12 to check console
- Look for red errors
- Refresh page
- Close and reopen browser

---

## 🚀 API Testing (Advanced)

If buttons still don't work, test the API directly:

```bash
# 1. Health check
curl http://localhost:5000/health

# 2. Register
curl -X POST http://localhost:5000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email":"test@test.com",
    "password":"Test123!",
    "firstName":"Test",
    "lastName":"User"
  }'

# 3. Login (copy the token from register response)
curl -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email":"test@test.com",
    "password":"Test123!"
  }'

# 4. Create store (replace TOKEN with your token from login)
curl -X POST http://localhost:5000/tenants \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "name":"Test Store",
    "shopifyStoreUrl":"https://test.myshopify.com",
    "shopifyAccessToken":"shpat_test_local_development_12345"
  }'
```

---

## 📞 If Still Having Issues

1. **Share your browser console errors** (F12 → Console)
2. **Share your backend terminal output** (copy-paste what you see)
3. **Check these files exist:**
   - `backend/src/index.ts`
   - `frontend/app/page.tsx`
   - `frontend/app/dashboard/page.tsx`

---

## ✨ Summary

**Sample Token for Testing:**
```
shpat_test_local_development_12345
```

**Test Flow:**
1. Register → Create account
2. Connect Store → Add Shopify store
3. View Analytics → See dashboard metrics

**Both servers must be running:**
- Backend: `npm run dev` (in backend folder)
- Frontend: `npm run dev` (in frontend folder)

---

**Everything is ready! Just test it out! 🎉**

