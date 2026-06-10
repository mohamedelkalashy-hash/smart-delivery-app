using SmartDeliveryAPI.Data;
using SmartDeliveryAPI.Models;

namespace SmartDeliveryAPI.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext db)
    {
        if (db.Stores.Any()) return; // Already seeded

        // ===== STORES =====
        var stores = new List<Store>
        {
            new() { Name="KFC Egypt", Emoji="🍗", Category="restaurant", Cuisine="Fast Food", Rating=4.7, DeliveryTime="20-30 min", DeliveryFee="Free", IsOpen=true, Discount="20%", IsFeatured=true },
            new() { Name="Chef's Restaurant", Emoji="🍛", Category="restaurant", Cuisine="Egyptian", Rating=4.9, DeliveryTime="30-45 min", DeliveryFee="10 EGP", IsOpen=true, IsFeatured=true },
            new() { Name="Pizza Hut", Emoji="🍕", Category="restaurant", Cuisine="Pizza", Rating=4.5, DeliveryTime="35-50 min", DeliveryFee="15 EGP", IsOpen=true, Discount="15%", IsFeatured=false },
            new() { Name="Burger King", Emoji="🍔", Category="restaurant", Cuisine="Burgers", Rating=4.6, DeliveryTime="25-35 min", DeliveryFee="Free", IsOpen=false, IsFeatured=false },
            new() { Name="Carrefour Express", Emoji="🛒", Category="grocery", Cuisine="Supermarket", Rating=4.3, DeliveryTime="45-60 min", DeliveryFee="20 EGP", IsOpen=true, IsFeatured=true },
            new() { Name="Spinneys", Emoji="🏪", Category="grocery", Cuisine="Supermarket", Rating=4.5, DeliveryTime="40-55 min", DeliveryFee="15 EGP", IsOpen=true, Discount="10%", IsFeatured=false },
            new() { Name="Najm Pharmacy", Emoji="💊", Category="pharmacy", Cuisine="Pharmacy", Rating=4.8, DeliveryTime="20-30 min", DeliveryFee="Free", IsOpen=true, IsFeatured=true },
            new() { Name="Starbucks", Emoji="☕", Category="coffee", Cuisine="Café", Rating=4.6, DeliveryTime="25-35 min", DeliveryFee="15 EGP", IsOpen=true, IsFeatured=true },
            new() { Name="Nile Sweets", Emoji="🍰", Category="sweets", Cuisine="Sweets", Rating=4.7, DeliveryTime="30-40 min", DeliveryFee="10 EGP", IsOpen=true, Discount="25%", IsFeatured=false },
        };
        db.Stores.AddRange(stores);
        await db.SaveChangesAsync();

        // ===== MENU ITEMS =====
        var menus = new List<MenuItem>
        {
            // KFC (stores[0])
            new() { StoreId=stores[0].Id, Name="Zinger Classic", Description="Crispy chicken with special sauce", Price=89, Emoji="🍗", Category="Meals" },
            new() { StoreId=stores[0].Id, Name="Family Bucket", Description="8 pieces + fries + drinks", Price=259, Emoji="🪣", Category="Meals" },
            new() { StoreId=stores[0].Id, Name="Large Fries", Description="Crispy golden fries", Price=35, Emoji="🍟", Category="Sides" },
            new() { StoreId=stores[0].Id, Name="Pepsi", Description="500ml soft drink", Price=20, Emoji="🥤", Category="Drinks" },
            // Chef's (stores[1])
            new() { StoreId=stores[1].Id, Name="Koshary", Description="Egyptian koshary with sauce & onions", Price=45, Emoji="🍲", Category="Mains" },
            new() { StoreId=stores[1].Id, Name="Grilled Chicken", Description="Herb-marinated grilled chicken with salad", Price=120, Emoji="🍗", Category="Mains" },
            new() { StoreId=stores[1].Id, Name="Hummus", Description="Creamy hummus with tahini & olive oil", Price=30, Emoji="🥙", Category="Starters" },
            // Pizza Hut (stores[2])
            new() { StoreId=stores[2].Id, Name="Margherita Pizza", Description="Tomato sauce & mozzarella cheese", Price=130, Emoji="🍕", Category="Pizza" },
            new() { StoreId=stores[2].Id, Name="Special Pizza", Description="Chicken, ranch & vegetables", Price=160, Emoji="🍕", Category="Pizza" },
            new() { StoreId=stores[2].Id, Name="Alfredo Pasta", Description="Pasta with cream sauce & cheese", Price=95, Emoji="🍝", Category="Pasta" },
            // Burger King (stores[3])
            new() { StoreId=stores[3].Id, Name="Whopper Grilled", Description="Flame-grilled beef burger with cheese", Price=115, Emoji="🍔", Category="Burgers" },
            new() { StoreId=stores[3].Id, Name="Chicken Royal", Description="Crispy chicken sandwich", Price=89, Emoji="🥪", Category="Sandwiches" },
            // Carrefour (stores[4])
            new() { StoreId=stores[4].Id, Name="Full Cream Milk 1L", Description="Fresh full-fat milk", Price=32, Emoji="🥛", Category="Dairy" },
            new() { StoreId=stores[4].Id, Name="White Toast Bread", Description="500g white loaf", Price=15, Emoji="🍞", Category="Bakery" },
            new() { StoreId=stores[4].Id, Name="Fresh Eggs 30pcs", Description="White fresh eggs", Price=65, Emoji="🥚", Category="Protein" },
            new() { StoreId=stores[4].Id, Name="Banana per kg", Description="Fresh bananas", Price=22, Emoji="🍌", Category="Fruit" },
            // Spinneys (stores[5])
            new() { StoreId=stores[5].Id, Name="Tropicana OJ 1L", Description="Natural orange juice", Price=45, Emoji="🍊", Category="Drinks" },
            new() { StoreId=stores[5].Id, Name="Philadelphia Cream 200g", Description="Cream cheese", Price=55, Emoji="🧀", Category="Dairy" },
            // Pharmacy (stores[6])
            new() { StoreId=stores[6].Id, Name="Paracetamol 500mg", Description="Pain reliever & fever reducer", Price=15, Emoji="💊", Category="Pain Relief" },
            new() { StoreId=stores[6].Id, Name="Vitamin C 1000mg", Description="Dietary supplement 30 tablets", Price=85, Emoji="🍋", Category="Vitamins" },
            new() { StoreId=stores[6].Id, Name="Moisturizing Cream", Description="For dry skin", Price=120, Emoji="🧴", Category="Skincare" },
            // Starbucks (stores[7])
            new() { StoreId=stores[7].Id, Name="Caramel Latte", Description="Espresso with caramel & whipped cream", Price=95, Emoji="☕", Category="Coffee" },
            new() { StoreId=stores[7].Id, Name="Mocha Frappuccino", Description="Iced chocolate drink", Price=110, Emoji="🥤", Category="Cold Drinks" },
            new() { StoreId=stores[7].Id, Name="Red Velvet Cake", Description="Velvety cake with cream", Price=75, Emoji="🍰", Category="Desserts" },
            // Nile Sweets (stores[8])
            new() { StoreId=stores[8].Id, Name="Knafa with Cheese", Description="Fresh knafa with cheese & syrup", Price=75, Emoji="🍯", Category="Oriental" },
            new() { StoreId=stores[8].Id, Name="Cheesecake", Description="Blueberry cheesecake", Price=90, Emoji="🍰", Category="Cakes" },
            new() { StoreId=stores[8].Id, Name="Basbousa", Description="Semolina cake with syrup & walnuts", Price=40, Emoji="🍮", Category="Oriental" },
        };
        db.MenuItems.AddRange(menus);

        // ===== DRIVERS =====
        var drivers = new List<Driver>
        {
            new() { Name="Mohamed El-Shanawi", Phone="01001111111", Avatar="🚴", Status="active", TotalOrders=142, Rating=4.9 },
            new() { Name="Omar El-Sayed",      Phone="01002222222", Avatar="🛵", Status="busy",   TotalOrders=98,  Rating=4.7 },
            new() { Name="Tarek Ali",          Phone="01003333333", Avatar="🚲", Status="active", TotalOrders=75,  Rating=4.8 },
            new() { Name="Sami Hassan",        Phone="01004444444", Avatar="🚴", Status="off",    TotalOrders=203, Rating=4.6 },
            new() { Name="Osama Bakr",         Phone="01005555555", Avatar="🛵", Status="active", TotalOrders=56,  Rating=4.9 },
            new() { Name="Rami Fathy",         Phone="01006666666", Avatar="🚲", Status="busy",   TotalOrders=31,  Rating=4.5 },
        };
        db.Drivers.AddRange(drivers);

        // ===== PROMO CODES =====
        var promos = new List<PromoCode>
        {
            new() { Code="SMART30",  Description="30% off your first order",          DiscountPercent=30, ExpiryDate=DateTime.UtcNow.AddDays(30),  MaxUses=500, UsedCount=142 },
            new() { Code="FRIDAY20", Description="20% off on Fridays",                DiscountPercent=20, ExpiryDate=DateTime.UtcNow.AddDays(120), MaxUses=1000,UsedCount=67  },
            new() { Code="FREE15",   Description="15% off any order",                 DiscountPercent=15, ExpiryDate=DateTime.UtcNow.AddDays(90),  MaxUses=200, UsedCount=23  },
            new() { Code="WELCOME10",Description="10% off for new users",             DiscountPercent=10, ExpiryDate=DateTime.UtcNow.AddDays(365), MaxUses=9999,UsedCount=389 },
        };
        db.PromoCodes.AddRange(promos);

        // ===== USERS =====
        var user = new User { Phone = "01001234567", Name = "Ahmed Mohamed" };
        db.Users.Add(user);
        await db.SaveChangesAsync();

        // ===== SAMPLE ORDERS =====
        var orders = new List<Order>
        {
            new() { OrderNumber="ORD-1001", UserId=user.Id, StoreId=stores[0].Id, Status="delivered", Subtotal=198, DeliveryFee=0,  Total=198, PaymentMethod="cash",  Address="Nile Street, Cairo",       CreatedAt=DateTime.UtcNow.AddHours(-2),  EstimatedMinutes=30 },
            new() { OrderNumber="ORD-1002", UserId=user.Id, StoreId=stores[7].Id, Status="delivered", Subtotal=170, DeliveryFee=15, Total=185, PaymentMethod="card",  Address="Engineers District, Giza",  CreatedAt=DateTime.UtcNow.AddDays(-1),   EstimatedMinutes=35 },
            new() { OrderNumber="ORD-1003", UserId=user.Id, StoreId=stores[4].Id, Status="delivered", Subtotal=112, DeliveryFee=20, Total=132, PaymentMethod="wallet", Address="Nile Street, Cairo",       CreatedAt=DateTime.UtcNow.AddDays(-5),   EstimatedMinutes=50 },
        };
        db.Orders.AddRange(orders);
        await db.SaveChangesAsync();

        // ===== NOTIFICATIONS =====
        var notifs = new List<Notification>
        {
            new() { UserId=user.Id, Icon="🚀", Title="Your order is on the way!", Body="Your rider is 5 minutes away",               IsRead=false, CreatedAt=DateTime.UtcNow.AddMinutes(-5)  },
            new() { UserId=user.Id, Icon="🎁", Title="20% off this Friday",       Body="Use code FRIDAY20 when ordering",            IsRead=false, CreatedAt=DateTime.UtcNow.AddHours(-1)   },
            new() { UserId=user.Id, Icon="⭐", Title="How was your order?",       Body="Rate your experience with KFC Egypt",        IsRead=false, CreatedAt=DateTime.UtcNow.AddDays(-1)    },
            new() { UserId=user.Id, Icon="✅", Title="Order delivered",           Body="Your order ORD-1003 was delivered",          IsRead=true,  CreatedAt=DateTime.UtcNow.AddDays(-5)    },
        };
        db.Notifications.AddRange(notifs);
        await db.SaveChangesAsync();
    }
}
