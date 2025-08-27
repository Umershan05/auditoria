using System.ComponentModel.DataAnnotations;

namespace SmartAuditorium.Application.DTOs.Auditorium
{
    public class BlockedDateRequestDto
    {
        [Required]
        public string Date { get; set; } = string.Empty;
        
        [StringLength(500)]
        public string? Reason { get; set; }
    }
}
