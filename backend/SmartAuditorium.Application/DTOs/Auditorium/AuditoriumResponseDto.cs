namespace SmartAuditorium.Application.DTOs.Auditorium
{
    public class AuditoriumResponseDto
    {
        public int Id { get; set; }
        public string? Name { get; set; }
        public int Capacity { get; set; }
        public decimal Price { get; set; }
        public string? Location { get; set; }
        public Guid OwnerId { get; set; }
        public List<string>? ImageUrls { get; set; }
        public List<BlockedDateResponseDto>? BlockedDates { get; set; }
    }
}