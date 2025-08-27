using System.ComponentModel.DataAnnotations;
using SmartAuditorium.Domain.Entities;

namespace SmartAuditorium.Domain.Entities
{
    public class Auditorium
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string? Name { get; set; }

        public int Capacity { get; set; }

        public decimal Price { get; set; }

        [Required]
        [StringLength(200)]
        public string? Location { get; set; }

        public Guid OwnerId { get; set; }
        public AuditoriumUser? Owner { get; set; }

        public ICollection<Image>? Images { get; set; }
        public ICollection<BlockedDate>? BlockedDates { get; set; }
    }
}
