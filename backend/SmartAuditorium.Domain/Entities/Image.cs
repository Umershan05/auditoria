using System.ComponentModel.DataAnnotations;

namespace SmartAuditorium.Domain.Entities
{
    public class Image
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public string? FilePath { get; set; }

        public int AuditoriumId { get; set; }
        public Auditorium? Auditorium { get; set; }
    }
}