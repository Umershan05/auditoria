using SmartAuditorium.Domain.Enums;
using System;

namespace SmartAuditorium.Application.DTOs.Booking
{
    public class AuditoriumBookingResponseDto
    {
        public int Id { get; set; }
        public Guid UserId { get; set; }
        public int AuditoriumId { get; set; }
        public BookingStatus Status { get; set; }
        public DateTime EventDate { get; set; }
        public string? EventType { get; set; }
        public TimeSpan StartTime { get; set; }
        public TimeSpan EndTime { get; set; }
        public int ExpectedGuestCount { get; set; }
        public string? SpecialRequests { get; set; }
        public string? UserName { get; set; }
    }
}