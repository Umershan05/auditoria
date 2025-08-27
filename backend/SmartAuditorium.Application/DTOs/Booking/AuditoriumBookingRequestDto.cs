using System;

namespace SmartAuditorium.Application.DTOs.Booking
{
    public class AuditoriumBookingRequestDto
    {
        public int AuditoriumId { get; set; }
        public string EventDate { get; set; } = string.Empty; // Changed to string to handle frontend input
        public string? EventType { get; set; }
        public string StartTime { get; set; } = string.Empty; // Changed to string to handle frontend input
        public string EndTime { get; set; } = string.Empty; // Changed to string to handle frontend input
        public int ExpectedGuestCount { get; set; }
        public string? SpecialRequests { get; set; }
    }
}