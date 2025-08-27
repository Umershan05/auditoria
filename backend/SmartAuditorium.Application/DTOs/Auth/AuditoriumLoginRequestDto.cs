using System.ComponentModel.DataAnnotations;

namespace SmartAuditorium.Application.DTOs.Auth
{
    public class AuditoriumLoginRequestDto
    {
        [Required]
        public string? UsernameOrEmail { get; set; }

        [Required]
        public string? Password { get; set; }
    }
}