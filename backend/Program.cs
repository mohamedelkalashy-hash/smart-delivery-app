using Microsoft.EntityFrameworkCore;
using System.Text.Json.Serialization;
using SmartDeliveryAPI.Data;
using SmartDeliveryAPI.Models;

var builder = WebApplication.CreateBuilder(args);

// ===== DATABASE — auto-detect PostgreSQL (production) or SQLite (local) =====
var databaseUrl = Environment.GetEnvironmentVariable("DATABASE_URL")
               ?? builder.Configuration.GetConnectionString("DefaultConnection")
               ?? "Data Source=smart_delivery.db";

builder.Services.AddDbContext<AppDbContext>(opt =>
{
    if (databaseUrl.StartsWith("postgresql://") || databaseUrl.StartsWith("postgres://"))
    {
        // Production: PostgreSQL (Supabase / Railway / Render)
        // Convert Heroku-style URL to Npgsql connection string if needed
        opt.UseNpgsql(databaseUrl);
    }
    else
    {
        // Local development: SQLite
        opt.UseSqlite(databaseUrl);
    }
});

// ===== CORS — allow configured origins =====
var allowedOrigins = (Environment.GetEnvironmentVariable("ALLOWED_ORIGINS")
                   ?? builder.Configuration["AllowedOrigins"]
                   ?? "http://localhost:9000")
                   .Split(',', StringSplitOptions.RemoveEmptyEntries);

builder.Services.AddCors(opt => opt.AddDefaultPolicy(p =>
    p.WithOrigins(allowedOrigins)
     .AllowAnyMethod()
     .AllowAnyHeader()));

// Fix JSON circular reference errors from EF navigation properties
builder.Services.ConfigureHttpJsonOptions(opt =>
    opt.SerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles);

var app = builder.Build();
app.UseCors();

// ===== AUTO MIGRATE + SEED =====
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
    await DbSeeder.SeedAsync(db);
}

// ===== ROOT =====
app.MapGet("/", () => Results.Ok(new { app = "Smart Delivery API", version = "1.0", status = "running" }));

// ============================================================
// ===== STORES =====
// ============================================================

// GET all stores (with optional category filter)
app.MapGet("/api/stores", async (AppDbContext db, string? category) =>
{
    var q = db.Stores.Include(s => s.MenuItems).AsQueryable();
    if (!string.IsNullOrEmpty(category) && category != "all")
        q = q.Where(s => s.Category == category);
    var stores = await q.OrderByDescending(s => s.IsFeatured).ThenByDescending(s => s.Rating).ToListAsync();
    return Results.Ok(stores);
});

// GET single store with menu
app.MapGet("/api/stores/{id:int}", async (AppDbContext db, int id) =>
{
    var store = await db.Stores.Include(s => s.MenuItems).FirstOrDefaultAsync(s => s.Id == id);
    return store is null ? Results.NotFound() : Results.Ok(store);
});

// GET featured stores
app.MapGet("/api/stores/featured", async (AppDbContext db) =>
{
    var stores = await db.Stores.Include(s => s.MenuItems).Where(s => s.IsFeatured).ToListAsync();
    return Results.Ok(stores);
});

// POST create store
app.MapPost("/api/stores", async (AppDbContext db, AddStoreRequest req) =>
{
    var store = new Store
    {
        Name = req.Name, Emoji = req.Emoji, Category = req.Category,
        Cuisine = req.Cuisine, DeliveryTime = req.DeliveryTime,
        DeliveryFee = req.DeliveryFee, IsFeatured = req.IsFeatured
    };
    db.Stores.Add(store);
    await db.SaveChangesAsync();
    return Results.Created($"/api/stores/{store.Id}", store);
});

// PUT update store
app.MapPut("/api/stores/{id:int}", async (AppDbContext db, int id, AddStoreRequest req) =>
{
    var store = await db.Stores.FindAsync(id);
    if (store is null) return Results.NotFound();
    store.Name = req.Name; store.Emoji = req.Emoji; store.Category = req.Category;
    store.Cuisine = req.Cuisine; store.DeliveryTime = req.DeliveryTime;
    store.DeliveryFee = req.DeliveryFee; store.IsFeatured = req.IsFeatured;
    await db.SaveChangesAsync();
    return Results.Ok(store);
});

// PATCH toggle store open/closed
app.MapPatch("/api/stores/{id:int}/toggle", async (AppDbContext db, int id) =>
{
    var store = await db.Stores.FindAsync(id);
    if (store is null) return Results.NotFound();
    store.IsOpen = !store.IsOpen;
    await db.SaveChangesAsync();
    return Results.Ok(new { store.Id, store.IsOpen });
});

// DELETE store
app.MapDelete("/api/stores/{id:int}", async (AppDbContext db, int id) =>
{
    var store = await db.Stores.FindAsync(id);
    if (store is null) return Results.NotFound();
    db.Stores.Remove(store);
    await db.SaveChangesAsync();
    return Results.Ok(new { message = "Store deleted" });
});

// ============================================================
// ===== MENU ITEMS =====
// ============================================================

// GET menu items for a store
app.MapGet("/api/stores/{storeId:int}/menu", async (AppDbContext db, int storeId) =>
{
    var items = await db.MenuItems.Where(m => m.StoreId == storeId).ToListAsync();
    return Results.Ok(items);
});

// POST add menu item
app.MapPost("/api/menu", async (AppDbContext db, AddMenuItemRequest req) =>
{
    var item = new MenuItem
    {
        StoreId = req.StoreId, Name = req.Name, Description = req.Description,
        Price = req.Price, Emoji = req.Emoji, Category = req.Category
    };
    db.MenuItems.Add(item);
    await db.SaveChangesAsync();
    return Results.Created($"/api/menu/{item.Id}", item);
});

// PUT update menu item
app.MapPut("/api/menu/{id:int}", async (AppDbContext db, int id, AddMenuItemRequest req) =>
{
    var item = await db.MenuItems.FindAsync(id);
    if (item is null) return Results.NotFound();
    item.Name = req.Name; item.Description = req.Description;
    item.Price = req.Price; item.Emoji = req.Emoji; item.Category = req.Category;
    await db.SaveChangesAsync();
    return Results.Ok(item);
});

// PATCH toggle availability
app.MapPatch("/api/menu/{id:int}/toggle", async (AppDbContext db, int id) =>
{
    var item = await db.MenuItems.FindAsync(id);
    if (item is null) return Results.NotFound();
    item.IsAvailable = !item.IsAvailable;
    await db.SaveChangesAsync();
    return Results.Ok(new { item.Id, item.IsAvailable });
});

// DELETE menu item
app.MapDelete("/api/menu/{id:int}", async (AppDbContext db, int id) =>
{
    var item = await db.MenuItems.FindAsync(id);
    if (item is null) return Results.NotFound();
    db.MenuItems.Remove(item);
    await db.SaveChangesAsync();
    return Results.Ok(new { message = "Item deleted" });
});

// ============================================================
// ===== AUTH — Production OTP System =====
// ============================================================

// POST send OTP — generates code, stores in DB, sends via Twilio (if configured)
app.MapPost("/api/auth/send-otp", async (AppDbContext db, IConfiguration config, SendOtpRequest req) =>
{
    if (string.IsNullOrWhiteSpace(req.Phone))
        return Results.BadRequest(new { error = "Phone number is required" });

    // Generate 4-digit OTP
    var otp = new Random().Next(1000, 9999).ToString();
    var expiresAt = DateTime.UtcNow.AddMinutes(10);

    // Remove any existing OTP for this phone
    var existing = db.OtpCodes.Where(o => o.Phone == req.Phone);
    db.OtpCodes.RemoveRange(existing);

    // Store new OTP
    db.OtpCodes.Add(new OtpCode { Phone = req.Phone, Code = otp, ExpiresAt = expiresAt });
    await db.SaveChangesAsync();

    // Try send via Twilio if credentials are configured
    var twilioSid   = config["Twilio:AccountSid"] ?? Environment.GetEnvironmentVariable("TWILIO_SID");
    var twilioToken = config["Twilio:AuthToken"]  ?? Environment.GetEnvironmentVariable("TWILIO_TOKEN");
    var twilioFrom  = config["Twilio:FromPhone"]  ?? Environment.GetEnvironmentVariable("TWILIO_FROM_PHONE");
    bool smsSent = false;

    if (!string.IsNullOrEmpty(twilioSid) && !string.IsNullOrEmpty(twilioToken))
    {
        try
        {
            using var httpClient = new HttpClient();
            var credentials = Convert.ToBase64String(System.Text.Encoding.ASCII.GetBytes($"{twilioSid}:{twilioToken}"));
            httpClient.DefaultRequestHeaders.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Basic", credentials);
            var body = new FormUrlEncodedContent(new[]
            {
                new KeyValuePair<string, string>("To",   req.Phone),
                new KeyValuePair<string, string>("From", twilioFrom ?? ""),
                new KeyValuePair<string, string>("Body", $"Your Smart Delivery code is: {otp} (expires in 10 min)")
            });
            var response = await httpClient.PostAsync($"https://api.twilio.com/2010-04-01/Accounts/{twilioSid}/Messages.json", body);
            smsSent = response.IsSuccessStatusCode;
        }
        catch { /* SMS failed, fall through to dev mode */ }
    }

    // In development (no Twilio), return the OTP in response for testing
    if (!smsSent)
    {
        var isDev = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") == "Development"
                 || string.IsNullOrEmpty(twilioSid);
        return Results.Ok(new { sent = true, devMode = isDev, code = isDev ? otp : null });
    }

    return Results.Ok(new { sent = true, devMode = false });
});

// POST verify OTP — checks against DB, creates/returns user
app.MapPost("/api/auth/verify-otp", async (AppDbContext db, VerifyOtpRequest req) =>
{
    var record = await db.OtpCodes
        .FirstOrDefaultAsync(o => o.Phone == req.Phone && o.Code == req.Otp);

    if (record is null)
        return Results.BadRequest(new { error = "Invalid OTP code" });

    if (record.ExpiresAt < DateTime.UtcNow)
    {
        db.OtpCodes.Remove(record);
        await db.SaveChangesAsync();
        return Results.BadRequest(new { error = "OTP has expired. Please request a new code." });
    }

    // OTP valid — delete it (one-time use)
    db.OtpCodes.Remove(record);

    // Find or create user
    var user = await db.Users.FirstOrDefaultAsync(u => u.Phone == req.Phone);
    if (user is null)
    {
        user = new User { Phone = req.Phone, Name = req.Name ?? "User" };
        db.Users.Add(user);
        await db.SaveChangesAsync();
        db.Notifications.Add(new Notification
        {
            UserId = user.Id, Icon = "🎉",
            Title = "Welcome to Smart Delivery!",
            Body = "Use code WELCOME10 for 10% off your first order"
        });
    }
    await db.SaveChangesAsync();

    return Results.Ok(new { verified = true, user.Id, user.Phone, user.Name, user.CreatedAt });
});

// POST login / register with phone (legacy — kept for backward compatibility)
app.MapPost("/api/auth/login", async (AppDbContext db, LoginRequest req) =>
{
    var user = await db.Users.FirstOrDefaultAsync(u => u.Phone == req.Phone);
    if (user is null)
    {
        user = new User { Phone = req.Phone, Name = req.Name ?? "User" };
        db.Users.Add(user);
        await db.SaveChangesAsync();
    }
    return Results.Ok(new { user.Id, user.Phone, user.Name, user.CreatedAt });
});

// POST guest login
app.MapPost("/api/auth/guest", async (AppDbContext db) =>
{
    var guestPhone = $"guest_{DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()}";
    var user = new User { Phone = guestPhone, Name = "Guest", IsGuest = true };
    db.Users.Add(user);
    await db.SaveChangesAsync();
    return Results.Ok(new { user.Id, user.Phone, user.Name, isGuest = true });
});

// ============================================================
// ===== ORDERS =====
// ============================================================

// GET all orders (admin)
app.MapGet("/api/orders", async (AppDbContext db, string? status) =>
{
    var q = db.Orders
        .Include(o => o.User)
        .Include(o => o.Store)
        .Include(o => o.Items)
        .Include(o => o.Driver)
        .AsQueryable();
    if (!string.IsNullOrEmpty(status) && status != "all")
        q = q.Where(o => o.Status == status);
    var orders = await q.OrderByDescending(o => o.CreatedAt).ToListAsync();
    return Results.Ok(orders);
});

// GET orders for a user
app.MapGet("/api/orders/user/{userId:int}", async (AppDbContext db, int userId) =>
{
    var orders = await db.Orders
        .Include(o => o.Store)
        .Include(o => o.Items)
        .Where(o => o.UserId == userId)
        .OrderByDescending(o => o.CreatedAt)
        .ToListAsync();
    return Results.Ok(orders);
});

// GET single order
app.MapGet("/api/orders/{id:int}", async (AppDbContext db, int id) =>
{
    var order = await db.Orders
        .Include(o => o.User).Include(o => o.Store)
        .Include(o => o.Items).Include(o => o.Driver)
        .FirstOrDefaultAsync(o => o.Id == id);
    return order is null ? Results.NotFound() : Results.Ok(order);
});

// POST place order
app.MapPost("/api/orders", async (AppDbContext db, PlaceOrderRequest req) =>
{
    // Validate promo if provided
    double discount = 0;
    if (!string.IsNullOrEmpty(req.PromoCode))
    {
        var promo = await db.PromoCodes.FirstOrDefaultAsync(p =>
            p.Code == req.PromoCode.ToUpper() && p.IsActive &&
            (p.ExpiryDate == null || p.ExpiryDate > DateTime.UtcNow) &&
            p.UsedCount < p.MaxUses);
        if (promo is not null)
        {
            // Calculate subtotal first
            double sub = 0;
            foreach (var i in req.Items)
            {
                var mi = await db.MenuItems.FindAsync(i.MenuItemId);
                if (mi is not null) sub += mi.Price * i.Quantity;
            }
            discount = Math.Round(sub * promo.DiscountPercent / 100.0, 2);
            promo.UsedCount++;
        }
    }

    // Build order items & calculate totals
    var orderItems = new List<OrderItem>();
    double subtotal = 0;
    var store = await db.Stores.FindAsync(req.StoreId);
    double deliveryFee = store?.DeliveryFee == "Free" ? 0 : 15;

    foreach (var i in req.Items)
    {
        var mi = await db.MenuItems.FindAsync(i.MenuItemId);
        if (mi is null) continue;
        subtotal += mi.Price * i.Quantity;
        orderItems.Add(new OrderItem
        {
            MenuItemId = mi.Id, Name = mi.Name, Emoji = mi.Emoji,
            Price = mi.Price, Quantity = i.Quantity
        });
    }

    var orderNumber = $"ORD-{DateTimeOffset.UtcNow.ToUnixTimeSeconds() % 100000}";
    var order = new Order
    {
        OrderNumber = orderNumber,
        UserId = req.UserId,
        StoreId = req.StoreId,
        Status = "new",
        Subtotal = subtotal,
        DeliveryFee = deliveryFee,
        Discount = discount,
        Total = subtotal + deliveryFee - discount,
        PromoCode = req.PromoCode,
        Address = req.Address,
        PaymentMethod = req.PaymentMethod,
        Notes = req.Notes,
        EstimatedMinutes = new Random().Next(25, 50),
        Items = orderItems
    };
    db.Orders.Add(order);

    // Notification for user
    db.Notifications.Add(new Notification
    {
        UserId = req.UserId, Icon = "📦",
        Title = "Order Placed!",
        Body = $"Your order {orderNumber} has been received and is being prepared"
    });

    // Assign a free driver if available
    var driver = await db.Drivers.FirstOrDefaultAsync(d => d.Status == "active");
    if (driver is not null)
    {
        order.DriverId = driver.Id;
        driver.Status = "busy";
    }

    await db.SaveChangesAsync();
    return Results.Created($"/api/orders/{order.Id}", new {
        order.Id, order.OrderNumber, order.Status,
        order.Total, order.EstimatedMinutes, order.CreatedAt
    });
});

// PATCH update order status
app.MapPatch("/api/orders/{id:int}/status", async (AppDbContext db, int id, UpdateOrderStatusRequest req) =>
{
    var order = await db.Orders.Include(o => o.Driver).FirstOrDefaultAsync(o => o.Id == id);
    if (order is null) return Results.NotFound();

    order.Status = req.Status;

    // Free up driver when delivered/cancelled
    if ((req.Status == "delivered" || req.Status == "cancelled") && order.Driver is not null)
    {
        order.Driver.Status = "active";
        if (req.Status == "delivered") order.Driver.TotalOrders++;
    }

    // Send notification to user
    var (icon, title, body) = req.Status switch
    {
        "preparing"  => ("👨‍🍳", "Preparing your order", "The kitchen is now preparing your order"),
        "on-way"     => ("🚴", "On the way!", "Your rider has picked up your order"),
        "delivered"  => ("✅", "Order Delivered!", "Enjoy your order! Please rate your experience"),
        "cancelled"  => ("❌", "Order Cancelled", "Your order has been cancelled"),
        _            => ("📦", "Order Updated", $"Status: {req.Status}")
    };
    db.Notifications.Add(new Notification { UserId = order.UserId, Icon = icon, Title = title, Body = body });

    await db.SaveChangesAsync();
    return Results.Ok(new { order.Id, order.Status });
});

// ============================================================
// ===== USERS =====
// ============================================================

// GET all users
app.MapGet("/api/users", async (AppDbContext db) =>
{
    var users = await db.Users
        .Where(u => !u.IsGuest)
        .Select(u => new {
            u.Id, u.Name, u.Phone, u.CreatedAt,
            OrderCount = db.Orders.Count(o => o.UserId == u.Id),
            TotalSpent  = db.Orders.Where(o => o.UserId == u.Id && o.Status == "delivered").Sum(o => (double?)o.Total) ?? 0,
            LastOrder   = db.Orders.Where(o => o.UserId == u.Id).Max(o => (DateTime?)o.CreatedAt)
        })
        .ToListAsync();
    return Results.Ok(users);
});

// ============================================================
// ===== DRIVERS =====
// ============================================================

app.MapGet("/api/drivers", async (AppDbContext db) =>
    Results.Ok(await db.Drivers.OrderByDescending(d => d.Rating).ToListAsync()));

app.MapPost("/api/drivers", async (AppDbContext db, AddDriverRequest req) =>
{
    var driver = new Driver { Name = req.Name, Phone = req.Phone, Avatar = req.Avatar };
    db.Drivers.Add(driver);
    await db.SaveChangesAsync();
    return Results.Created($"/api/drivers/{driver.Id}", driver);
});

app.MapPatch("/api/drivers/{id:int}/status", async (AppDbContext db, int id, string status) =>
{
    var driver = await db.Drivers.FindAsync(id);
    if (driver is null) return Results.NotFound();
    driver.Status = status;
    await db.SaveChangesAsync();
    return Results.Ok(driver);
});

app.MapDelete("/api/drivers/{id:int}", async (AppDbContext db, int id) =>
{
    var driver = await db.Drivers.FindAsync(id);
    if (driver is null) return Results.NotFound();
    db.Drivers.Remove(driver);
    await db.SaveChangesAsync();
    return Results.Ok(new { message = "Driver deleted" });
});

// ============================================================
// ===== PROMO CODES =====
// ============================================================

app.MapGet("/api/promos", async (AppDbContext db) =>
    Results.Ok(await db.PromoCodes.OrderByDescending(p => p.IsActive).ToListAsync()));

app.MapPost("/api/promos", async (AppDbContext db, AddPromoRequest req) =>
{
    if (await db.PromoCodes.AnyAsync(p => p.Code == req.Code.ToUpper()))
        return Results.Conflict(new { error = "Code already exists" });
    var promo = new PromoCode
    {
        Code = req.Code.ToUpper(), Description = req.Description,
        DiscountPercent = req.DiscountPercent, ExpiryDate = req.ExpiryDate, MaxUses = req.MaxUses
    };
    db.PromoCodes.Add(promo);
    await db.SaveChangesAsync();
    return Results.Created($"/api/promos/{promo.Id}", promo);
});

// POST validate promo
app.MapPost("/api/promos/validate", async (AppDbContext db, ValidatePromoRequest req) =>
{
    var promo = await db.PromoCodes.FirstOrDefaultAsync(p =>
        p.Code == req.Code.ToUpper() && p.IsActive &&
        (p.ExpiryDate == null || p.ExpiryDate > DateTime.UtcNow) &&
        p.UsedCount < p.MaxUses);

    if (promo is null)
        return Results.Ok(new { valid = false, message = "Invalid or expired code" });

    var discountAmount = Math.Round(req.Subtotal * promo.DiscountPercent / 100.0, 2);
    return Results.Ok(new {
        valid = true, code = promo.Code, discountPercent = promo.DiscountPercent,
        discountAmount, description = promo.Description
    });
});

app.MapPatch("/api/promos/{id:int}/toggle", async (AppDbContext db, int id) =>
{
    var promo = await db.PromoCodes.FindAsync(id);
    if (promo is null) return Results.NotFound();
    promo.IsActive = !promo.IsActive;
    await db.SaveChangesAsync();
    return Results.Ok(new { promo.Id, promo.IsActive });
});

app.MapDelete("/api/promos/{id:int}", async (AppDbContext db, int id) =>
{
    var promo = await db.PromoCodes.FindAsync(id);
    if (promo is null) return Results.NotFound();
    db.PromoCodes.Remove(promo);
    await db.SaveChangesAsync();
    return Results.Ok(new { message = "Promo deleted" });
});

// ============================================================
// ===== NOTIFICATIONS =====
// ============================================================

app.MapGet("/api/notifications/{userId:int}", async (AppDbContext db, int userId) =>
{
    var notifs = await db.Notifications
        .Where(n => n.UserId == userId)
        .OrderByDescending(n => n.CreatedAt)
        .ToListAsync();
    return Results.Ok(notifs);
});

app.MapPatch("/api/notifications/{id:int}/read", async (AppDbContext db, int id) =>
{
    var notif = await db.Notifications.FindAsync(id);
    if (notif is null) return Results.NotFound();
    notif.IsRead = true;
    await db.SaveChangesAsync();
    return Results.Ok(new { notif.Id, notif.IsRead });
});

app.MapPatch("/api/notifications/user/{userId:int}/read-all", async (AppDbContext db, int userId) =>
{
    await db.Notifications.Where(n => n.UserId == userId && !n.IsRead)
        .ExecuteUpdateAsync(s => s.SetProperty(n => n.IsRead, true));
    return Results.Ok(new { message = "All marked as read" });
});

// ============================================================
// ===== FAVORITES =====
// ============================================================

app.MapGet("/api/favorites/{userId:int}", async (AppDbContext db, int userId) =>
{
    var favs = await db.Favorites
        .Include(f => f.Store).ThenInclude(s => s!.MenuItems)
        .Where(f => f.UserId == userId)
        .ToListAsync();
    return Results.Ok(favs.Select(f => f.Store));
});

app.MapPost("/api/favorites/toggle", async (AppDbContext db, ToggleFavoriteRequest req) =>
{
    var fav = await db.Favorites.FirstOrDefaultAsync(f => f.UserId == req.UserId && f.StoreId == req.StoreId);
    if (fav is not null)
    {
        db.Favorites.Remove(fav);
        await db.SaveChangesAsync();
        return Results.Ok(new { added = false, message = "Removed from favorites" });
    }
    db.Favorites.Add(new Favorite { UserId = req.UserId, StoreId = req.StoreId });
    await db.SaveChangesAsync();
    return Results.Ok(new { added = true, message = "Added to favorites" });
});

// ============================================================
// ===== RATINGS
// ============================================================

// POST submit a store rating
app.MapPost("/api/ratings", async (AppDbContext db, AddRatingRequest req) =>
{
    if (req.Stars < 1 || req.Stars > 5)
        return Results.BadRequest(new { error = "Stars must be 1-5" });

    // Upsert: one rating per user per store
    var existing = await db.Ratings.FirstOrDefaultAsync(r => r.UserId == req.UserId && r.StoreId == req.StoreId);
    if (existing is not null)
    {
        existing.Stars   = req.Stars;
        existing.Comment = req.Comment;
        existing.OrderId = req.OrderId;
    }
    else
    {
        db.Ratings.Add(new StoreRating
        {
            UserId  = req.UserId,  StoreId = req.StoreId,
            Stars   = req.Stars,   Comment = req.Comment,
            OrderId = req.OrderId
        });
    }

    // Recalculate store average rating
    await db.SaveChangesAsync();
    var avgRating = await db.Ratings
        .Where(r => r.StoreId == req.StoreId)
        .AverageAsync(r => (double)r.Stars);
    var store = await db.Stores.FindAsync(req.StoreId);
    if (store is not null)
    {
        store.Rating = Math.Round(avgRating, 1);
        await db.SaveChangesAsync();
    }

    return Results.Ok(new { message = "Rating saved", newAvgRating = Math.Round(avgRating, 1) });
});

// GET all ratings for a store
app.MapGet("/api/ratings/store/{storeId:int}", async (AppDbContext db, int storeId) =>
{
    var ratings = await db.Ratings
        .Include(r => r.User)
        .Where(r => r.StoreId == storeId)
        .OrderByDescending(r => r.CreatedAt)
        .Select(r => new {
            r.Id, r.Stars, r.Comment, r.CreatedAt,
            userName = r.User!.Name
        })
        .ToListAsync();
    return Results.Ok(ratings);
});

// GET all ratings by a user
app.MapGet("/api/ratings/user/{userId:int}", async (AppDbContext db, int userId) =>
{
    var ratings = await db.Ratings
        .Include(r => r.Store)
        .Where(r => r.UserId == userId)
        .OrderByDescending(r => r.CreatedAt)
        .Select(r => new {
            r.Id, r.Stars, r.Comment, r.CreatedAt,
            storeName  = r.Store!.Name,
            storeEmoji = r.Store.Emoji
        })
        .ToListAsync();
    return Results.Ok(ratings);
});

// ============================================================
// ===== REORDER HELPER
// ============================================================

// GET reorder data — returns items from a past order for cart re-population
app.MapGet("/api/orders/{id:int}/reorder", async (AppDbContext db, int id) =>
{
    var order = await db.Orders
        .Include(o => o.Store)
        .Include(o => o.Items)
        .FirstOrDefaultAsync(o => o.Id == id);
    if (order is null) return Results.NotFound();
    return Results.Ok(new {
        storeId   = order.StoreId,
        storeName = order.Store!.Name,
        storeEmoji= order.Store.Emoji,
        items     = order.Items.Select(i => new { i.MenuItemId, i.Name, i.Emoji, i.Price, i.Quantity })
    });
});

// GET user profile stats
app.MapGet("/api/users/{id:int}/stats", async (AppDbContext db, int id) =>
{
    var user = await db.Users.FindAsync(id);
    if (user is null) return Results.NotFound();

    var orders = await db.Orders
        .Where(o => o.UserId == id)
        .ToListAsync();

    var totalOrders  = orders.Count;
    var totalSpent   = orders.Where(o => o.Status == "delivered").Sum(o => o.Total);
    var favCount     = await db.Favorites.CountAsync(f => f.UserId == id);
    var ratingCount  = await db.Ratings.CountAsync(r => r.UserId == id);

    return Results.Ok(new
    {
        id           = user.Id,
        name         = user.Name,
        phone        = user.Phone,
        isGuest      = user.IsGuest,
        memberSince  = user.CreatedAt.ToString("MMM yyyy"),
        totalOrders,
        totalSpent   = Math.Round(totalSpent, 0),
        favCount,
        ratingCount
    });
});

// PATCH user profile (update name)
app.MapPatch("/api/users/{id:int}", async (AppDbContext db, int id, UpdateProfileRequest req) =>
{
    var user = await db.Users.FindAsync(id);
    if (user is null) return Results.NotFound();
    if (!string.IsNullOrWhiteSpace(req.Name)) user.Name = req.Name;
    await db.SaveChangesAsync();
    return Results.Ok(new { id = user.Id, name = user.Name });
});

// ============================================================
// ===== ORDER STATUS UPDATE (Dashboard "Update →" button)
// ============================================================

app.MapPost("/api/orders/{id:int}/status", async (AppDbContext db, int id, UpdateOrderStatusRequest req) =>
{
    var order = await db.Orders.FindAsync(id);
    if (order is null) return Results.NotFound();
    var valid = new[] { "new", "preparing", "on-way", "delivered", "cancelled" };
    if (!valid.Contains(req.Status)) return Results.BadRequest("Invalid status");
    order.Status = req.Status;
    if (req.DriverId.HasValue) order.DriverId = req.DriverId.Value;
    await db.SaveChangesAsync();
    return Results.Ok(new { id = order.Id, status = order.Status, orderNumber = order.OrderNumber });
});

// ============================================================
// ===== STORE TOGGLE OPEN/CLOSE
// ============================================================

app.MapPost("/api/stores/{id:int}/toggle", async (AppDbContext db, int id) =>
{
    var store = await db.Stores.FindAsync(id);
    if (store is null) return Results.NotFound();
    store.IsOpen = !store.IsOpen;
    await db.SaveChangesAsync();
    return Results.Ok(new { id = store.Id, name = store.Name, isOpen = store.IsOpen });
});

// ============================================================
// ===== ANALYTICS (Dashboard) =====
// ============================================================

app.MapGet("/api/analytics/overview", async (AppDbContext db) =>
{
    var today = DateTime.UtcNow.Date;
    return Results.Ok(new
    {
        totalOrders      = await db.Orders.CountAsync(),
        todayOrders      = await db.Orders.CountAsync(o => o.CreatedAt >= today),
        todayRevenue     = await db.Orders.Where(o => o.CreatedAt >= today && o.Status == "delivered").SumAsync(o => (double?)o.Total) ?? 0,
        totalRevenue     = await db.Orders.Where(o => o.Status == "delivered").SumAsync(o => (double?)o.Total) ?? 0,
        activeCustomers  = await db.Users.CountAsync(u => !u.IsGuest),
        registeredStores = await db.Stores.CountAsync(),
        activeDrivers    = await db.Drivers.CountAsync(d => d.Status == "active"),
        pendingOrders    = await db.Orders.CountAsync(o => o.Status == "new" || o.Status == "preparing")
    });
});

app.MapGet("/api/analytics/revenue-chart", async (AppDbContext db) =>
{
    var last7 = Enumerable.Range(0, 7).Select(i => DateTime.UtcNow.Date.AddDays(-6 + i)).ToList();
    var data = new List<object>();
    foreach (var day in last7)
    {
        var rev = await db.Orders
            .Where(o => o.CreatedAt.Date == day && o.Status == "delivered")
            .SumAsync(o => (double?)o.Total) ?? 0;
        data.Add(new { date = day.ToString("MMM dd"), revenue = rev });
    }
    return Results.Ok(data);
});

app.MapGet("/api/analytics/category-dist", async (AppDbContext db) =>
{
    var total = await db.Orders.CountAsync();
    if (total == 0) return Results.Ok(new object[] { });
    var dist = await db.Orders
        .Include(o => o.Store)
        .GroupBy(o => o.Store!.Category)
        .Select(g => new { category = g.Key, count = g.Count(), percent = Math.Round(g.Count() * 100.0 / total, 1) })
        .ToListAsync();
    return Results.Ok(dist);
});

// GET top 5 stores by order count
app.MapGet("/api/analytics/top-stores", async (AppDbContext db) =>
{
    var top = await db.Orders
        .Include(o => o.Store)
        .Where(o => o.Store != null)
        .GroupBy(o => new { o.StoreId, o.Store!.Name, o.Store.Emoji })
        .Select(g => new {
            storeId   = g.Key.StoreId,
            name      = g.Key.Name,
            emoji     = g.Key.Emoji,
            orderCount = g.Count(),
            revenue   = Math.Round(g.Where(o => o.Status == "delivered").Sum(o => (double?)o.Total) ?? 0, 0)
        })
        .OrderByDescending(x => x.orderCount)
        .Take(5)
        .ToListAsync();
    return Results.Ok(top);
});

// GET order counts grouped by delivery zone (parsed from Address field)
app.MapGet("/api/analytics/zones", async (AppDbContext db) =>
{
    var orders = await db.Orders
        .Where(o => !string.IsNullOrEmpty(o.Address))
        .Select(o => o.Address)
        .ToListAsync();

    // Extract first word/segment as zone label
    var grouped = orders
        .Select(addr => addr!.Split(new[] { ' ', '،', ',', '-' }, StringSplitOptions.RemoveEmptyEntries).FirstOrDefault() ?? "Unknown")
        .GroupBy(z => z)
        .Select(g => new { name = g.Key, count = g.Count() })
        .OrderByDescending(x => x.count)
        .Take(6)
        .ToList();

    var maxCount = grouped.FirstOrDefault()?.count ?? 1;
    var result = grouped.Select(z => new {
        name  = z.name,
        count = z.count,
        pct   = Math.Round(z.count * 100.0 / maxCount, 0)
    });
    return Results.Ok(result);
});

// GET last 6 months revenue for bar chart
app.MapGet("/api/analytics/month-chart", async (AppDbContext db) =>
{
    var months = Enumerable.Range(0, 6)
        .Select(i => DateTime.UtcNow.Date.AddDays(-(DateTime.UtcNow.Day - 1)).AddMonths(-5 + i))
        .ToList();
    var data = new List<object>();
    foreach (var m in months)
    {
        var nextM = m.AddMonths(1);
        var rev = await db.Orders
            .Where(o => o.CreatedAt >= m && o.CreatedAt < nextM && o.Status == "delivered")
            .SumAsync(o => (double?)o.Total) ?? 0;
        data.Add(new { month = m.ToString("MMM"), revenue = Math.Round(rev, 0) });
    }
    return Results.Ok(data);
});

// Read PORT from environment (Railway sets this automatically)
// Falls back to 5000 for local development
var port = Environment.GetEnvironmentVariable("PORT") ?? "5000";
app.Run($"http://0.0.0.0:{port}");
