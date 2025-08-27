using System.ComponentModel.DataAnnotations;

namespace SmartAuditorium.Application.DTOs.Auditorium
{
    public class AuditoriumRequestDto
    {
        [Required]
        [StringLength(100)]
        public string? Name { get; set; }

        public int Capacity { get; set; }

        public decimal Price { get; set; }

        [Required]
        [StringLength(200)]
        public string? Location { get; set; }
    }
}