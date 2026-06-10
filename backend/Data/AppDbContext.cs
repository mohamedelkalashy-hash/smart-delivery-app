using Microsoft.EntityFrameworkCore;
using SmartDeliveryAPI.Models;

namespace SmartDeliveryAPI.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Store>        Stores        => Set<Store>();
    public DbSet<MenuItem>     MenuItems     => Set<MenuItem>();
    public DbSet<User>         Users         => Set<User>();
    public DbSet<Order>        Orders        => Set<Order>();
    public DbSet<OrderItem>    OrderItems    => Set<OrderItem>();
    public DbSet<Driver>       Drivers       => Set<Driver>();
    public DbSet<PromoCode>    PromoCodes    => Set<PromoCode>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<Favorite>     Favorites     => Set<Favorite>();
    public DbSet<StoreRating>  Ratings       => Set<StoreRating>();
    public DbSet<OtpCode>      OtpCodes      => Set<OtpCode>();

    protected override void OnModelCreating(ModelBuilder mb)
    {
        // Unique constraints
        mb.Entity<User>().HasIndex(u => u.Phone).IsUnique();
        mb.Entity<PromoCode>().HasIndex(p => p.Code).IsUnique();
        mb.Entity<Favorite>().HasIndex(f => new { f.UserId, f.StoreId }).IsUnique();

        // Cascade rules
        mb.Entity<Order>().HasOne(o => o.Driver).WithMany().HasForeignKey(o => o.DriverId).OnDelete(DeleteBehavior.SetNull);
        mb.Entity<MenuItem>().HasOne(m => m.Store).WithMany(s => s.MenuItems).HasForeignKey(m => m.StoreId).OnDelete(DeleteBehavior.Cascade);
        mb.Entity<OrderItem>().HasOne(oi => oi.Order).WithMany(o => o.Items).HasForeignKey(oi => oi.OrderId).OnDelete(DeleteBehavior.Cascade);
        mb.Entity<Notification>().HasOne(n => n.User).WithMany(u => u.Notifications).HasForeignKey(n => n.UserId).OnDelete(DeleteBehavior.Cascade);
        mb.Entity<Favorite>().HasOne(f => f.User).WithMany(u => u.Favorites).HasForeignKey(f => f.UserId).OnDelete(DeleteBehavior.Cascade);
        mb.Entity<Favorite>().HasOne(f => f.Store).WithMany(s => s.Favorites).HasForeignKey(f => f.StoreId).OnDelete(DeleteBehavior.Cascade);
        mb.Entity<StoreRating>().HasOne(r => r.User).WithMany().HasForeignKey(r => r.UserId).OnDelete(DeleteBehavior.Cascade);
        mb.Entity<StoreRating>().HasOne(r => r.Store).WithMany().HasForeignKey(r => r.StoreId).OnDelete(DeleteBehavior.Cascade);
    }
}
