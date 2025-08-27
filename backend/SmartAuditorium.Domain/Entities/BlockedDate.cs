using System.ComponentModel.DataAnnotations;

namespace SmartAuditorium.Domain.Entities
{
    public class BlockedDate
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public DateTime Date { get; set; }

        [StringLength(500)]
        public string? Reason { get; set; }

        [Required]
        public int AuditoriumId { get; set; }
        public Auditorium? Auditorium { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}