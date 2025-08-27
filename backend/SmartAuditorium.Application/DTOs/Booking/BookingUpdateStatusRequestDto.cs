using SmartAuditorium.Domain.Enums;

namespace SmartAuditorium.Application.DTOs.Booking
{
    public class BookingUpdateStatusRequestDto
    {
        public BookingStatus Status { get; set; }
    }
}