namespace SmartAuditorium.Application.DTOs.Auditorium
{
    public class BlockedDateResponseDto
    {
        public int Id { get; set; }
        public DateTime Date { get; set; }
        public string? Reason { get; set; }
        public int AuditoriumId { get; set; }
        public string AuditoriumName { get; set; } = string.Empty;
    }
}
