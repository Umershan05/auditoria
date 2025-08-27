using System.ComponentModel.DataAnnotations;
using SmartAuditorium.Domain.Enums;

namespace SmartAuditorium.Application.DTOs.Auth
{
    public class AuditoriumRegisterRequestDto
    {
        [Required]
        [EmailAddress]
        public string? Email { get; set; }

        [Required]
        public string? Username { get; set; }

        [Required]
        [MinLength(6)]
        public string? Password { get; set; }
        [Required]
        public AuditoriumRole Role { get; set; }
    }
}