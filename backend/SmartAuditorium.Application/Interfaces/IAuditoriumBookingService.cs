using SmartAuditorium.Application.DTOs.Booking;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace SmartAuditorium.Application.Interfaces
{
    public interface IAuditoriumBookingService
    {
        Task<AuditoriumBookingResponseDto> CreateAsync(AuditoriumBookingRequestDto request, Guid userId);
        Task<IEnumerable<AuditoriumBookingResponseDto>> GetUserBookingsAsync(Guid userId);
        Task<IEnumerable<AuditoriumBookingResponseDto>> GetOwnerBookingsAsync(Guid ownerId);
        Task<bool> UpdateStatusAsync(int bookingId, BookingUpdateStatusRequestDto request, Guid ownerId);
        Task<bool> CancelAsync(int bookingId, Guid userId);
        Task<IEnumerable<AuditoriumBookingResponseDto>> GetBookingsByAuditoriumAndDateRangeAsync(int auditoriumId, DateTime startDate, DateTime endDate);
    }
}