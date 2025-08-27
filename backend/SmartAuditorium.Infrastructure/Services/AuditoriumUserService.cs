using Microsoft.EntityFrameworkCore;
using SmartAuditorium.Application.Interfaces;
using SmartAuditorium.Domain.Entities;
using SmartAuditorium.Infrastructure.Persistence;
using System;
using System.Threading.Tasks;
using static BCrypt.Net.BCrypt;

namespace SmartAuditorium.Infrastructure.Services
{
    public class AuditoriumUserService : IAuditoriumUserService
    {
        private readonly SmartAuditoriumContext _context;

        public AuditoriumUserService(SmartAuditoriumContext context)
        {
            _context = context;
        }

        public async Task<AuditoriumUser?> GetUserByUsernameOrEmailAsync(string usernameOrEmail)
        {
            return await _context.Users
                .FirstOrDefaultAsync(u => u.Username == usernameOrEmail || u.Email == usernameOrEmail);
        }

        public async Task<AuditoriumUser> CreateUserAsync(AuditoriumUser user, string password)
        {
            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(password);
            user.CreatedAt = DateTime.UtcNow;
            await _context.Users.AddAsync(user);
            await _context.SaveChangesAsync();
            return user;
        }

        public async Task UpdateUserAsync(AuditoriumUser user)
        {
            _context.Users.Update(user);
            await _context.SaveChangesAsync();
        }

        public bool VerifyPassword(string password, string hashedPassword)
        {
            return BCrypt.Net.BCrypt.Verify(password, hashedPassword);
        }
    }
}