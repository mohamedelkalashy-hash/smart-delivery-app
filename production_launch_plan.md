# 🚀 Smart Delivery — Production Launch Plan
## Live Data + Public Deployment

> **Current state:** App runs locally on `localhost:9000` with SQLite + demo data.
> **Goal:** Live public URL, real users, real orders, production database.

---

## Phase 1 — Complete Live Data Integration (1–2 days)

### 1.1 Replace Demo OTP with Real SMS

Currently any 4-digit code works. Replace with a real SMS provider.

**Recommended: Twilio (free trial) or Vonage**

**Backend change in `Program.cs`:**
```csharp
// Install: dotnet add package Twilio
using Twilio;
using Twilio.Rest.Api.V2010.Account;

app.MapPost("/api/auth/send-otp", async (AppDbContext db, SendOtpRequest req) => {
    var otp = new Random().Next(1000, 9999).ToString();
    // Store OTP in DB with 5-min expiry
    db.OtpCodes.Add(new OtpCode { Phone = req.Phone, Code = otp, ExpiresAt = DateTime.UtcNow.AddMinutes(5) });
    await db.SaveChangesAsync();
    // Send via Twilio
    TwilioClient.Init(Environment.GetEnvironmentVariable("TWILIO_SID"), Environment.GetEnvironmentVariable("TWILIO_TOKEN"));
    await MessageResource.CreateAsync(body: $"Your Smart Delivery code: {otp}", from: new Twilio.Types.PhoneNumber("+1xxxxxxxxxx"), to: new Twilio.Types.PhoneNumber(req.Phone));
    return Results.Ok(new { sent = true });
});
```

**Cost:** ~$0.01/SMS (Twilio) or free 100 SMS/month (Vonage)

---

### 1.2 Real Payment Gateway

Replace "Cash on Delivery" UI-only with real payment processing.

**Recommended: Fawry API (Egypt) or Stripe (global)**

**Fawry (easiest for Egypt):**
- Register at developer.fawrystaging.com
- Add Fawry Checkout button that generates a payment reference number
- Webhook receives payment confirmation

**Stripe (global, easiest to integrate):**
```html
<!-- In index.html -->
<script src="https://js.stripe.com/v3/"></script>
```
```js
// In api-hooks.js finishOrder()
const stripe = Stripe('pk_live_...');
const { error } = await stripe.redirectToCheckout({
  lineItems: cart.map(item => ({ price: item.stripePriceId, quantity: item.qty })),
  mode: 'payment',
  successUrl: 'https://yourapp.com/success',
  cancelUrl:  'https://yourapp.com/cart',
});
```

---

### 1.3 Migrate Database: SQLite → PostgreSQL

SQLite is fine locally but **cannot be used in the cloud** (resets on every deploy).

**Step 1: Install PostgreSQL package**
```bash
cd backend
dotnet add package Npgsql.EntityFrameworkCore.PostgreSQL
```

**Step 2: Update `Program.cs`**
```csharp
// Replace SQLite line:
// opt.UseSqlite("Data Source=smart_delivery.db")
// With:
opt.UseNpgsql(Environment.GetEnvironmentVariable("DATABASE_URL"));
```

**Step 3: Update `appsettings.json`**
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=smart_delivery;Username=postgres;Password=yourpassword"
  }
}
```

**Free PostgreSQL options:**
| Provider | Free Tier | Notes |
|----------|-----------|-------|
| **Supabase** | 500 MB | Best for Egypt, has dashboard |
| **Railway** | 100 MB | Very easy setup |
| **Neon** | 512 MB | Serverless PostgreSQL |
| **Render** | 1 GB | 90-day free |

---

### 1.4 Environment Variables (Secrets)

Never hardcode API keys. Use `.env` file locally and cloud environment vars in production.

**Create `.env` file (local, never commit to git):**
```env
DATABASE_URL=postgresql://user:pass@host:5432/smart_delivery
TWILIO_SID=ACxxxxxxxxxx
TWILIO_TOKEN=xxxxxxxxxx
TWILIO_PHONE=+1xxxxxxxxxx
STRIPE_SECRET=sk_live_xxxxxxxxxx
STRIPE_PUBLIC=pk_live_xxxxxxxxxx
JWT_SECRET=your_random_256bit_secret_here
```

**Update `Program.cs` to read env vars:**
```csharp
var dbUrl = builder.Configuration["DATABASE_URL"] ?? "Data Source=smart_delivery.db";
```

---

### 1.5 Add Real Google Login (OAuth)

Currently clicking "Google" just sets `sdUser=google_user`. Connect real Google OAuth.

**Use Google Identity Services (free):**
```html
<!-- In index.html -->
<script src="https://accounts.google.com/gsi/client" async></script>
<div id="g_id_onload"
     data-client_id="YOUR_CLIENT_ID.apps.googleusercontent.com"
     data-callback="handleGoogleLogin">
</div>
```
```js
async function handleGoogleLogin(response) {
  // Send Google JWT token to backend to verify & create user
  const user = await API.auth.googleLogin(response.credential);
  _saveUser(user);
  launchApp();
}
```

---

## Phase 2 — PWA & Mobile Setup (1 day)

Make the customer app installable on mobile like a real app.

### 2.1 Add Web App Manifest
**Create `/manifest.json`:**
```json
{
  "name": "Smart Delivery",
  "short_name": "SmartDlvry",
  "description": "Order from the best restaurants near you",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0e0e1a",
  "theme_color": "#FF4500",
  "orientation": "portrait",
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

**Add to `index.html` `<head>`:**
```html
<link rel="manifest" href="/manifest.json" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
```

### 2.2 Add Service Worker (offline support)
**Create `/sw.js`:**
```js
const CACHE = 'smart-delivery-v1';
const ASSETS = ['/', '/index.html', '/css/app.css', '/css/features.css', '/js/app.js'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))));
self.addEventListener('fetch', e => e.respondWith(caches.match(e.request).then(r => r || fetch(e.request))));
```

**Register in `index.html`:**
```html
<script>
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js');
</script>
```

---

## Phase 3 — Deployment (1–2 days)

### Option A — Railway (Easiest, Recommended) 🌟

Deploy both backend and frontend from GitHub in one click.

**Steps:**
1. Push code to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Add PostgreSQL plugin → copy `DATABASE_URL`
4. Set environment variables in Railway dashboard
5. Backend auto-deploys on every git push

**Cost:** Free $5/month credit (enough for ~500 hours)

---

### Option B — Render + Netlify (Free forever)

| Component | Platform | URL |
|-----------|----------|-----|
| .NET API  | **Render** | `https://smart-delivery-api.onrender.com` |
| Frontend  | **Netlify** | `https://smart-delivery.netlify.app` |
| Database  | **Supabase** | Managed PostgreSQL |

**Render setup (Backend):**
1. Create `Dockerfile` in `/backend`:
```dockerfile
FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "SmartDeliveryAPI.dll"]
```
2. Push to GitHub
3. Go to render.com → New Web Service → Connect repo → Select `/backend` folder
4. Set environment vars → Deploy

**Netlify setup (Frontend):**
1. Update `API_BASE` in `api.js` to point to Render URL:
```js
const API_BASE = 'https://smart-delivery-api.onrender.com';
```
2. Go to netlify.com → New site from Git → Select repo
3. Build command: *(none — static files)*
4. Publish directory: `/` (root)
5. Deploy → get URL like `https://smart-delivery.netlify.app`

---

### Option C — VPS (Best Performance, ~$6/month)

Use DigitalOcean Droplet or Hetzner for full control.

```bash
# On VPS (Ubuntu):
sudo apt install nginx dotnet-sdk-8.0 postgresql

# Clone & run backend
git clone https://github.com/you/smart-delivery.git
cd smart-delivery/backend
dotnet publish -c Release -o /var/www/api
sudo systemctl start smart-delivery-api

# Configure Nginx as reverse proxy
# /etc/nginx/sites-available/smart-delivery
server {
    server_name smartdelivery.com;
    location /api/ { proxy_pass http://localhost:5000; }
    location / { root /var/www/frontend; }
}
```

---

## Phase 4 — Custom Domain + SSL (2 hours)

### 4.1 Buy a Domain
- **Namecheap**: ~$10/year for `.com`
- **GoDaddy**: ~$12/year
- **Freenom**: Free `.tk`, `.ml` domains (for testing)

### 4.2 Point Domain to Hosting
```
Type    Name    Value
A       @       <your server IP>
CNAME   www     <your server IP>
```

### 4.3 Enable HTTPS (Free SSL via Let's Encrypt)
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d smartdelivery.com -d www.smartdelivery.com
# Auto-renews every 90 days
```

---

## Phase 5 — Post-Launch (Ongoing)

### 5.1 Real-Time Push Notifications
Use **Firebase Cloud Messaging (FCM)** for push notifications when order status changes.

### 5.2 Analytics & Monitoring
- **Sentry.io** — free error tracking
- **Google Analytics** — free user analytics
- **UptimeRobot** — free uptime monitoring (alerts if site goes down)

### 5.3 Backup Database Daily
```bash
# Cron job on VPS
0 3 * * * pg_dump $DATABASE_URL | gzip > /backups/smart_delivery_$(date +\%Y\%m\%d).sql.gz
```

---

## 🗺️ Recommended Launch Roadmap

```
Week 1:
  Day 1-2: Migrate to PostgreSQL (Supabase) + env vars
  Day 3:   Add real Twilio OTP
  Day 4-5: Deploy backend to Render / Railway

Week 2:
  Day 1:   Deploy frontend to Netlify
  Day 2:   Set up custom domain + SSL
  Day 3:   Add PWA manifest + service worker
  Day 4-5: Add Stripe/Fawry payment
  Day 5:   Test everything end-to-end on live URL

Week 3:
  Add Google Login
  Add FCM push notifications
  Add Sentry error monitoring
  Soft launch 🎉
```

---

## 💰 Monthly Cost Estimate

| Service | Free Tier | Paid |
|---------|-----------|------|
| Railway (backend) | $5 credit/mo | $5–20/mo |
| Netlify (frontend) | ✅ Free | $0 |
| Supabase (database) | ✅ 500 MB free | $25/mo |
| Twilio (SMS) | 100 free SMS | ~$0.01/SMS |
| Domain | ❌ | ~$1/mo |
| **Total** | **~$0–1/mo to start** | **~$30/mo at scale** |

---

> [!TIP]
> **Fastest path to live:** Supabase (free DB) + Railway (free backend) + Netlify (free frontend) = **fully deployed in 1 day with $0 cost**.

> [!IMPORTANT]
> Before going live: change `JWT_SECRET`, use HTTPS only, validate all inputs on the backend, and rate-limit the OTP endpoint to prevent abuse.
