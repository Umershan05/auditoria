using SmartAuditorium.Application.DTOs.Auth;
using System.Threading.Tasks;

namespace SmartAuditorium.Application.Interfaces
{
    public interface IAuditoriumAuthService
    {
        Task<AuditoriumAuthResponseDto> RegisterAsync(AuditoriumRegisterRequestDto request);
        Task<AuditoriumAuthResponseDto> LoginAsync(AuditoriumLoginRequestDto request);
        Task<AuditoriumAuthResponseDto> RefreshTokenAsync(AuditoriumRefreshTokenRequestDto request);
        Task LogoutAsync(string refreshToken);
    }
}