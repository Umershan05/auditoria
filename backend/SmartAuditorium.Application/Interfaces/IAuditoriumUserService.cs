using SmartAuditorium.Domain.Entities;
using System.Threading.Tasks;

namespace SmartAuditorium.Application.Interfaces
{
    public interface IAuditoriumUserService
    {
        Task<AuditoriumUser?> GetUserByUsernameOrEmailAsync(string usernameOrEmail);
        Task<AuditoriumUser> CreateUserAsync(AuditoriumUser user, string password);
        Task UpdateUserAsync(AuditoriumUser user);
        bool VerifyPassword(string password, string hashedPassword);
    }
}