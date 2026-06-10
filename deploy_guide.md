# 🚀 Smart Delivery — Deploy to Production
## Step-by-Step Guide (Free hosting, live URL in ~1 hour)

---

## ✅ What Was Done Automatically

| Item | Status | Notes |
|------|--------|-------|
| PostgreSQL support | ✅ Done | Auto-detects DB type from `DATABASE_URL` |
| Dockerfile | ✅ Created | `/backend/Dockerfile` — ready for Railway |
| railway.toml | ✅ Created | Backend deploy config |
| netlify.toml | ✅ Created | Frontend deploy config |
| `.gitignore` | ✅ Created | Secrets excluded from git |
| `.env.example` | ✅ Created | Template for all env variables |
| `js/config.js` | ✅ Created | Change this 1 file to point to live backend |
| PWA Manifest | ✅ Created | `manifest.json` — app is installable |
| Service Worker | ✅ Created | `sw.js` — offline support + push notifications |
| App Icons | ✅ Created | `icons/icon-192.png` + `icons/icon-512.png` |
| Real OTP system | ✅ Done | OTP stored in DB with 10-min expiry |
| Twilio SMS | ✅ Ready | Just add TWILIO_SID, TOKEN, FROM_PHONE |

---

## Step 1 — Push Code to GitHub (5 min)

> [!IMPORTANT]
> You need a GitHub account. Sign up free at github.com

```bash
# In the project root folder, open PowerShell and run:

git init
git add .
git commit -m "feat: production-ready Smart Delivery platform"

# Create a new repo on github.com (name it: smart-delivery-app)
# Then connect and push:
git remote add origin https://github.com/YOUR_USERNAME/smart-delivery-app.git
git branch -M main
git push -u origin main
```

---

## Step 2 — Create Free PostgreSQL Database on Supabase (5 min)

1. Go to **[supabase.com](https://supabase.com)** → Sign up free
2. Click **"New Project"**
3. Name: `smart-delivery` | Region: pick nearest to Egypt (EU West or similar)
4. Set a strong database password → **Save it somewhere safe**
5. Wait ~2 minutes for the database to be ready
6. Go to **Project Settings → Database → Connection string → URI**
7. Copy the URI — it looks like:
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres
   ```
8. **Save this URL** — you'll need it in Step 3

---

## Step 3 — Deploy Backend to Railway (10 min)

1. Go to **[railway.app](https://railway.app)** → Sign up with GitHub (free)
2. Click **"New Project"** → **"Deploy from GitHub Repo"**
3. Select your `smart-delivery-app` repo
4. When asked which folder, select **`/backend`**
5. Railway will detect the Dockerfile automatically

**Set Environment Variables in Railway:**

Click your service → **Variables** tab → Add these one by one:

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | Your Supabase PostgreSQL URI from Step 2 |
| `ALLOWED_ORIGINS` | `https://your-app.netlify.app` (update after Step 4) |
| `ASPNETCORE_ENVIRONMENT` | `Production` |
| `ASPNETCORE_URLS` | `http://+:${PORT}` |

6. Click **Deploy** — wait ~3 minutes
7. Go to **Settings → Domains** → click **"Generate Domain"**
8. Copy your Railway backend URL: `https://smart-delivery-api.up.railway.app`

---

## Step 4 — Deploy Frontend to Netlify (5 min)

**Update the API URL first:**

Open `js/config.js` and change the URL to your Railway backend:
```js
// Change this:
window.__API_BASE = 'http://localhost:5000';

// To your Railway URL:
window.__API_BASE = 'https://smart-delivery-api.up.railway.app';
```

Then commit and push:
```bash
git add js/config.js
git commit -m "feat: point to production API"
git push
```

**Deploy to Netlify:**

1. Go to **[netlify.com](https://netlify.com)** → Sign up with GitHub (free)
2. Click **"Add new site"** → **"Import an existing project"**
3. Connect GitHub → Select `smart-delivery-app`
4. Build settings:
   - **Build command:** *(leave empty)*
   - **Publish directory:** `.` (dot = root)
5. Click **"Deploy site"** → wait ~1 minute
6. Your app is live at: `https://random-name.netlify.app`

**Optional: Set a custom subdomain:**
- Go to Netlify → Site settings → Domain management
- Click "Options" → "Edit site name"
- Change to something like `smart-delivery-eg`
- Your URL becomes: `https://smart-delivery-eg.netlify.app`

**Update Railway CORS:**
- Go back to Railway → Variables
- Update `ALLOWED_ORIGINS` to your Netlify URL

---

## Step 5 — Update Admin Dashboard (2 min)

The dashboard also needs to know the API URL. Find `dashboard.html` and add `config.js` before the other scripts:

```html
<!-- Add this BEFORE other scripts in dashboard.html -->
<script src="js/config.js"></script>
```

---

## Step 6 — Test Everything Live (10 min)

Open your Netlify URL and verify:

- [ ] App loads (splash → onboarding → login)
- [ ] Guest login works
- [ ] Phone OTP: enter a phone number → code appears (dev mode shows code in UI)
- [ ] Store cards load from the real database
- [ ] Add item to cart → checkout → order placed
- [ ] Order appears in dashboard at `/dashboard.html`
- [ ] Install as PWA: on mobile, click "Add to Home Screen"

---

## Step 7 — Add Real SMS (Optional, when ready)

1. Sign up at **[twilio.com](https://twilio.com)** (free trial = $15 credit)
2. Get: Account SID, Auth Token, and a phone number
3. Add to Railway environment variables:
   ```
   TWILIO_SID=ACxxxxxxxxxxxxxxxxxx
   TWILIO_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxx
   TWILIO_FROM_PHONE=+1xxxxxxxxxx
   ```
4. Railway auto-redeploys → OTPs are now sent as real SMS

---

## 🌍 Your Live URLs

After completion:

| App | URL |
|-----|-----|
| 📱 Customer App | `https://smart-delivery-eg.netlify.app` |
| 📊 Admin Dashboard | `https://smart-delivery-eg.netlify.app/dashboard.html` |
| ⚙️ Backend API | `https://smart-delivery-api.up.railway.app` |
| 🗄️ Database | Supabase dashboard → supabase.com/dashboard |

---

> [!TIP]
> **Auto-deploy on every git push:** Both Railway and Netlify watch your GitHub repo. Every time you `git push`, both the backend and frontend update automatically within 2-3 minutes. No manual deployment needed.

> [!NOTE]
> **Free tier limits:**
> - Railway: $5 credit/month ≈ 500 hours (enough for 24/7 with 1 service)
> - Netlify: 100GB bandwidth/month free (plenty for hundreds of users)
> - Supabase: 500MB database, 50,000 rows free (enough for months of real data)
