using SmartAuditorium.Domain.Enums;

namespace SmartAuditorium.Domain.Entities;

public class AuditoriumUser
{
    public Guid Id { get; set; }
    public string? Username { get; set; }
    public string? PasswordHash { get; set; }
    public string? Email { get; set; }
    public AuditoriumRole Role { get; set; }
    public string? RefreshToken { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? LastLogin { get; set; }
}