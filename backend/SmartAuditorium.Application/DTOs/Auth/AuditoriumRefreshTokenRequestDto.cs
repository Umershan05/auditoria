using System.ComponentModel.DataAnnotations;

namespace SmartAuditorium.Application.DTOs.Auth
{
    public class AuditoriumRefreshTokenRequestDto
    {
        [Required]
        public string? RefreshToken { get; set; }
    }
}