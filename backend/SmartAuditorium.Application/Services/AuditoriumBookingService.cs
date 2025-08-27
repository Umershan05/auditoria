using Microsoft.EntityFrameworkCore;
using SmartAuditorium.Application.DTOs.Booking;
using SmartAuditorium.Application.Interfaces;
using SmartAuditorium.Domain.Entities;
using SmartAuditorium.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace SmartAuditorium.Application.Services
{
    public class AuditoriumBookingService : IAuditoriumBookingService
    {
        private readonly IRepository<Booking> _bookingRepository;
        private readonly IRepository<Auditorium> _auditoriumRepository;
        private readonly IRepository<BlockedDate> _blockedDateRepository;

        public AuditoriumBookingService(IRepository<Booking> bookingRepository, IRepository<Auditorium> auditoriumRepository, IRepository<BlockedDate> blockedDateRepository)
        {
            _bookingRepository = bookingRepository;
            _auditoriumRepository = auditoriumRepository;
            _blockedDateRepository = blockedDateRepository;
        }

        public async Task<AuditoriumBookingResponseDto> CreateAsync(AuditoriumBookingRequestDto request, Guid userId)
        {
            // Parse the date and time strings
            if (!DateTime.TryParse(request.EventDate, out DateTime eventDate))
            {
                throw new Exception("Invalid event date format. Please use YYYY-MM-DD format.");
            }

            if (!TimeSpan.TryParse(request.StartTime, out TimeSpan startTime))
            {
                throw new Exception("Invalid start time format. Please use HH:MM format.");
            }

            if (!TimeSpan.TryParse(request.EndTime, out TimeSpan endTime))
            {
                throw new Exception("Invalid end time format. Please use HH:MM format.");
            }

            var auditorium = await _auditoriumRepository.GetByIdAsync(request.AuditoriumId);
            if (auditorium == null)
            {
                throw new Exception("Auditorium not found.");
            }

            // Check if the date is blocked
            var blockedDate = await _blockedDateRepository.GetAll()
                .Where(bd => bd.AuditoriumId == request.AuditoriumId && 
                            bd.Date.Date == eventDate.Date)
                .FirstOrDefaultAsync();

            if (blockedDate != null)
            {
                throw new Exception($"Cannot book on {eventDate:yyyy-MM-dd} - This date is blocked by the owner. Reason: {blockedDate.Reason ?? "No reason provided"}");
            }

            // Check for time conflicts with existing bookings
            var conflictingBookings = await _bookingRepository.GetAll()
                .Where(b => b.AuditoriumId == request.AuditoriumId && 
                           b.EventDate.Date == eventDate.Date &&
                           b.Status != BookingStatus.Cancelled && 
                           b.Status != BookingStatus.Rejected &&
                           ((startTime >= b.StartTime && startTime < b.EndTime) ||
                            (endTime > b.StartTime && endTime <= b.EndTime) ||
                            (startTime <= b.StartTime && endTime >= b.EndTime)))
                .ToListAsync();

            if (conflictingBookings.Any())
            {
                var conflictDetails = string.Join(", ", conflictingBookings.Select(b => 
                    $"{b.StartTime:HH:mm}-{b.EndTime:HH:mm}"));
                throw new Exception($"Time conflict detected on {eventDate:yyyy-MM-dd}. Existing bookings: {conflictDetails}");
            }

            var booking = new Booking
            {
                AuditoriumId = request.AuditoriumId,
                UserId = userId,
                EventDate = eventDate,
                EventType = request.EventType ?? string.Empty,
                StartTime = startTime,
                EndTime = endTime,
                ExpectedGuestCount = request.ExpectedGuestCount,
                SpecialRequests = request.SpecialRequests ?? string.Empty,
                Status = BookingStatus.Pending
            };

            await _bookingRepository.AddAsync(booking);

            return new AuditoriumBookingResponseDto
            {
                Id = booking.Id,
                AuditoriumId = booking.AuditoriumId,
                UserId = booking.UserId,
                EventDate = booking.EventDate,
                EventType = booking.EventType,
                StartTime = booking.StartTime,
                EndTime = booking.EndTime,
                ExpectedGuestCount = booking.ExpectedGuestCount,
                SpecialRequests = booking.SpecialRequests,
                Status = booking.Status
            };
        }

        public async Task<IEnumerable<AuditoriumBookingResponseDto>> GetUserBookingsAsync(Guid userId)
        {
            var bookings = await _bookingRepository.GetAll().Where(b => b.UserId == userId).ToListAsync();
            return bookings.Select(booking => new AuditoriumBookingResponseDto
            {
                Id = booking.Id,
                AuditoriumId = booking.AuditoriumId,
                UserId = booking.UserId,
                EventDate = booking.EventDate,
                EventType = booking.EventType,
                StartTime = booking.StartTime,
                EndTime = booking.EndTime,
                ExpectedGuestCount = booking.ExpectedGuestCount,
                SpecialRequests = booking.SpecialRequests,
                Status = booking.Status
            });
        }

        public async Task<IEnumerable<AuditoriumBookingResponseDto>> GetOwnerBookingsAsync(Guid ownerId)
        {
            var auditoriums = await _auditoriumRepository.GetAll().Where(a => a.OwnerId == ownerId).Select(a => a.Id).ToListAsync();
            var bookings = await _bookingRepository.GetAll().Where(b => auditoriums.Contains(b.AuditoriumId)).ToListAsync();
            return bookings.Select(booking => new AuditoriumBookingResponseDto
            {
                Id = booking.Id,
                AuditoriumId = booking.AuditoriumId,
                UserId = booking.UserId,
                EventDate = booking.EventDate,
                EventType = booking.EventType,
                StartTime = booking.StartTime,
                EndTime = booking.EndTime,
                ExpectedGuestCount = booking.ExpectedGuestCount,
                SpecialRequests = booking.SpecialRequests,
                Status = booking.Status
            });
        }

        public async Task<bool> UpdateStatusAsync(int bookingId, BookingUpdateStatusRequestDto request, Guid ownerId)
        {
            var booking = await _bookingRepository.GetByIdAsync(bookingId);
            if (booking == null)
            {
                return false;
            }

            var auditorium = await _auditoriumRepository.GetByIdAsync(booking.AuditoriumId);
            if (auditorium == null)
            {
                return false;
            }

            // Debug logging to understand the authorization issue
            Console.WriteLine($"Debug - UpdateStatusAsync: BookingId={bookingId}, AuditoriumId={booking.AuditoriumId}");
            Console.WriteLine($"Debug - UpdateStatusAsync: Auditorium.OwnerId={auditorium.OwnerId}, RequestedOwnerId={ownerId}");
            Console.WriteLine($"Debug - UpdateStatusAsync: OwnerId types - Auditorium: {auditorium.OwnerId.GetType()}, Requested: {ownerId.GetType()}");
            Console.WriteLine($"Debug - UpdateStatusAsync: OwnerId comparison result: {auditorium.OwnerId == ownerId}");

            if (auditorium.OwnerId != ownerId)
            {
                Console.WriteLine($"Debug - UpdateStatusAsync: Authorization failed - Auditorium owner {auditorium.OwnerId} != Requested owner {ownerId}");
                return false;
            }

            booking.Status = request.Status;
            await _bookingRepository.UpdateAsync(booking);
            return true;
        }

        public async Task<bool> CancelAsync(int bookingId, Guid userId)
        {
            var booking = await _bookingRepository.GetByIdAsync(bookingId);
            if (booking == null || booking.UserId != userId)
            {
                return false;
            }

            await _bookingRepository.DeleteAsync(booking);
            return true;
        }

        public async Task<IEnumerable<AuditoriumBookingResponseDto>> GetBookingsByAuditoriumAndDateRangeAsync(int auditoriumId, DateTime startDate, DateTime endDate)
        {
            var bookings = await _bookingRepository.GetAll()
                .Where(b => b.AuditoriumId == auditoriumId && 
                           b.EventDate >= startDate && 
                           b.EventDate <= endDate)
                .Include(b => b.User) // Include User data
                .ToListAsync();

            return bookings.Select(booking => new AuditoriumBookingResponseDto
            {
                Id = booking.Id,
                AuditoriumId = booking.AuditoriumId,
                UserId = booking.UserId,
                EventDate = booking.EventDate,
                EventType = booking.EventType,
                StartTime = booking.StartTime,
                EndTime = booking.EndTime,
                ExpectedGuestCount = booking.ExpectedGuestCount,
                SpecialRequests = booking.SpecialRequests,
                Status = booking.Status,
                UserName = booking.User?.Username // Populate UserName from User entity
            });
        }
    }
}