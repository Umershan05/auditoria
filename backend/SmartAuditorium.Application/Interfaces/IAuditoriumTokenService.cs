using SmartAuditorium.Domain.Entities;
using System.Security.Claims;

namespace SmartAuditorium.Application.Interfaces
{
    public interface IAuditoriumTokenService
    {
        string GenerateAccessToken(AuditoriumUser user);
        string GenerateRefreshToken();
        ClaimsPrincipal GetPrincipalFromExpiredToken(string token);
    }
}