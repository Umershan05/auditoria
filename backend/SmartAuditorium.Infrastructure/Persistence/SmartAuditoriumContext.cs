using Microsoft.EntityFrameworkCore;
using SmartAuditorium.Domain.Entities;

namespace SmartAuditorium.Infrastructure.Persistence;

public class SmartAuditoriumContext : DbContext
{
    public SmartAuditoriumContext(DbContextOptions<SmartAuditoriumContext> options) : base(options)
    {
    }

    public DbSet<AuditoriumUser> Users { get; set; }
    public DbSet<Auditorium> Auditoriums { get; set; }
    public DbSet<Image> Images { get; set; }
    public DbSet<BlockedDate> BlockedDates { get; set; }
    public DbSet<Booking> Bookings { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        
        modelBuilder.Entity<Auditorium>()
            .HasOne(a => a.Owner)
            .WithMany()
            .HasForeignKey(a => a.OwnerId);

        modelBuilder.Entity<Image>()
            .HasOne(i => i.Auditorium)
            .WithMany(a => a.Images)
            .HasForeignKey(i => i.AuditoriumId);

        modelBuilder.Entity<BlockedDate>()
            .HasOne(b => b.Auditorium)
            .WithMany(a => a.BlockedDates)
            .HasForeignKey(b => b.AuditoriumId);

        modelBuilder.Entity<Booking>()
            .HasOne(b => b.User)
            .WithMany()
            .HasForeignKey(b => b.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Booking>()
            .HasOne(b => b.Auditorium)
            .WithMany()
            .HasForeignKey(b => b.AuditoriumId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}