using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using SmartAuditorium.Domain.Entities;
using SmartAuditorium.Domain.Enums;
using SmartAuditorium.Infrastructure.Persistence;
using SmartAuditorium.Application.Interfaces;
using static BCrypt.Net.BCrypt;

namespace SmartAuditorium.API.Extensions
{
    public static class HostExtensions
    {
        public static async Task SeedAdminUser(this IHost host)
        {
            using (var scope = host.Services.CreateScope())
            {
                var services = scope.ServiceProvider;
                try
                {
                    var context = services.GetRequiredService<SmartAuditoriumContext>();
                    var userService = services.GetRequiredService<IAuditoriumUserService>();

                    // Ensure the database is created and migrations are applied
                    await context.Database.MigrateAsync();

                    // Seed Admin User
                    if (!await context.Users.AnyAsync(u => u.Role == AuditoriumRole.Admin))
                    {
                        var adminUser = new AuditoriumUser
                        {
                            Username = "admin",
                            Email = "admin@smartauditorium.com",
                            Role = AuditoriumRole.Admin
                        };
                        await userService.CreateUserAsync(adminUser, "Admin@123"); // Consider using a strong, configurable password
                        Console.WriteLine("Admin user seeded successfully.");
                    }
                }
                catch (Exception ex)
                {
                    var logger = services.GetRequiredService<ILogger<IHost>>();
                    logger.LogError(ex, "An error occurred while seeding the database.");
                }
            }
        }
    }
}