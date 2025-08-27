using SmartAuditorium.Domain.Enums;
using System;

namespace SmartAuditorium.Domain.Entities
{
    public class Booking
    {
        public int Id { get; set; }
        public Guid UserId { get; set; }
        public int AuditoriumId { get; set; }
        public BookingStatus Status { get; set; }
        public DateTime EventDate { get; set; }
        public string EventType { get; set; }
        public TimeSpan StartTime { get; set; }
        public TimeSpan EndTime { get; set; }
        public int ExpectedGuestCount { get; set; }
        public string SpecialRequests { get; set; }

        public virtual AuditoriumUser User { get; set; }
        public virtual Auditorium Auditorium { get; set; }
    }
}