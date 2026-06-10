namespace SmartDeliveryAPI.Models;

public class Store
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string Emoji { get; set; } = "";
    public string Category { get; set; } = "";    // restaurant, grocery, pharmacy, coffee, sweets
    public string Cuisine { get; set; } = "";
    public double Rating { get; set; } = 4.5;
    public string DeliveryTime { get; set; } = "30-45 min";
    public string DeliveryFee { get; set; } = "15 EGP";
    public bool IsOpen { get; set; } = true;
    public string? Discount { get; set; }
    public bool IsFeatured { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<MenuItem> MenuItems { get; set; } = [];
    public ICollection<Favorite> Favorites { get; set; } = [];
}

public class MenuItem
{
    public int Id { get; set; }
    public int StoreId { get; set; }
    public Store? Store { get; set; }
    public string Name { get; set; } = "";
    public string Description { get; set; } = "";
    public double Price { get; set; }
    public string Emoji { get; set; } = "🍽️";
    public string Category { get; set; } = "";
    public bool IsAvailable { get; set; } = true;
}

public class User
{
    public int Id { get; set; }
    public string Phone { get; set; } = "";
    public string Name { get; set; } = "Guest";
    public bool IsGuest { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<Order> Orders { get; set; } = [];
    public ICollection<Favorite> Favorites { get; set; } = [];
    public ICollection<Notification> Notifications { get; set; } = [];
}

public class Order
{
    public int Id { get; set; }
    public string OrderNumber { get; set; } = "";
    public int UserId { get; set; }
    public User? User { get; set; }
    public int StoreId { get; set; }
    public Store? Store { get; set; }
    public int? DriverId { get; set; }
    public Driver? Driver { get; set; }
    public string Status { get; set; } = "new";   // new, preparing, on-way, delivered, cancelled
    public double Subtotal { get; set; }
    public double DeliveryFee { get; set; } = 15;
    public double Discount { get; set; } = 0;
    public double Total { get; set; }
    public string? PromoCode { get; set; }
    public string Address { get; set; } = "";
    public string PaymentMethod { get; set; } = "cash";
    public string? Notes { get; set; }
    public int EstimatedMinutes { get; set; } = 35;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<OrderItem> Items { get; set; } = [];
}

public class OrderItem
{
    public int Id { get; set; }
    public int OrderId { get; set; }
    public Order? Order { get; set; }
    public int MenuItemId { get; set; }
    public string Name { get; set; } = "";
    public string Emoji { get; set; } = "";
    public double Price { get; set; }
    public int Quantity { get; set; }
}

public class Driver
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string Phone { get; set; } = "";
    public string Avatar { get; set; } = "🚴";
    public string Status { get; set; } = "active";  // active, busy, off
    public int TotalOrders { get; set; } = 0;
    public double Rating { get; set; } = 4.5;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class PromoCode
{
    public int Id { get; set; }
    public string Code { get; set; } = "";
    public string Description { get; set; } = "";
    public int DiscountPercent { get; set; }
    public string DiscountType { get; set; } = "percent";  // percent, amount, free_delivery
    public DateTime? ExpiryDate { get; set; }
    public int UsedCount { get; set; } = 0;
    public int MaxUses { get; set; } = 500;
    public bool IsActive { get; set; } = true;
}

public class Notification
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public User? User { get; set; }
    public string Icon { get; set; } = "🔔";
    public string Title { get; set; } = "";
    public string Body { get; set; } = "";
    public bool IsRead { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class Favorite
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public User? User { get; set; }
    public int StoreId { get; set; }
    public Store? Store { get; set; }
}

public class StoreRating
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public User? User { get; set; }
    public int StoreId { get; set; }
    public Store? Store { get; set; }
    public int? OrderId { get; set; }
    public int Stars { get; set; } = 5;      // 1-5
    public string? Comment { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

// ===== OTP Codes (Production Auth) =====
public class OtpCode
{
    public int Id { get; set; }
    public string Phone { get; set; } = "";
    public string Code { get; set; } = "";
    public DateTime ExpiresAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

// ===== DTOs (Request/Response shapes) =====
public record PlaceOrderRequest(
    int UserId, int StoreId, string Address, string PaymentMethod,
    string? PromoCode, string? Notes,
    List<OrderItemRequest> Items
);
public record OrderItemRequest(int MenuItemId, int Quantity);
public record ValidatePromoRequest(string Code, double Subtotal);
public record LoginRequest(string Phone, string? Name);
public record SendOtpRequest(string Phone);
public record VerifyOtpRequest(string Phone, string Otp, string? Name);
public record AddStoreRequest(string Name, string Emoji, string Category, string Cuisine, string DeliveryTime, string DeliveryFee, bool IsFeatured);
public record AddMenuItemRequest(int StoreId, string Name, string Description, double Price, string Emoji, string Category);
public record AddDriverRequest(string Name, string Phone, string Avatar);
public record AddPromoRequest(string Code, string Description, int DiscountPercent, DateTime? ExpiryDate, int MaxUses);
public record UpdateOrderStatusRequest(string Status, int? DriverId);
public record ToggleFavoriteRequest(int UserId, int StoreId);
public record AddRatingRequest(int UserId, int StoreId, int Stars, string? Comment, int? OrderId);
public record UpdateProfileRequest(string? Name, string? Phone);
