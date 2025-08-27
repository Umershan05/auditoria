using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using SmartAuditorium.Application.DTOs.Auditorium;
using SmartAuditorium.Application.Interfaces;
using SmartAuditorium.Domain.Entities;
using SmartAuditorium.Domain.Enums;

namespace SmartAuditorium.Application.Services
{
    public class BlockedDateService : IBlockedDateService
    {
        private readonly IRepository<BlockedDate> _blockedDateRepository;
        private readonly IRepository<Auditorium> _auditoriumRepository;
        private readonly IRepository<Booking> _bookingRepository;

        public BlockedDateService(IRepository<BlockedDate> blockedDateRepository, IRepository<Auditorium> auditoriumRepository, IRepository<Booking> bookingRepository)
        {
            _blockedDateRepository = blockedDateRepository;
            _auditoriumRepository = auditoriumRepository;
            _bookingRepository = bookingRepository;
        }

        public async Task<IEnumerable<BlockedDateResponseDto>> GetBlockedDatesByAuditoriumAsync(int auditoriumId)
        {
            // Get auditorium to find its ID
            var auditorium = await _auditoriumRepository.GetByIdAsync(auditoriumId);
            if (auditorium == null)
            {
                throw new ApplicationException("Auditorium not found.");
            }

            var blockedDates = await _blockedDateRepository.FindAsync(bd => bd.AuditoriumId == auditorium.Id);

            return blockedDates.Select(bd => new BlockedDateResponseDto
            {
                Id = bd.Id,
                Date = bd.Date,
                Reason = bd.Reason,
                AuditoriumId = bd.AuditoriumId,
                AuditoriumName = auditorium?.Name ?? string.Empty
            }).OrderBy(bd => bd.Date);
        }

        public async Task<BlockedDateResponseDto> CreateBlockedDateAsync(int auditoriumId, BlockedDateRequestDto request, Guid ownerId)
        {
            // Parse the date string to DateTime
            if (!DateTime.TryParse(request.Date, out DateTime parsedDate))
            {
                throw new ApplicationException("The selected date format is invalid. Please use YYYY-MM-DD format.");
            }

            // Validate auditorium exists and user owns it
            var auditorium = await _auditoriumRepository.GetByIdAsync(auditoriumId);
            if (auditorium == null)
            {
                throw new ApplicationException("Auditorium not found.");
            }

            if (auditorium.OwnerId != ownerId)
            {
                throw new ApplicationException("You can only block dates for your own auditoriums.");
            }

            // Check if date is already blocked
            var existingBlockedDate = await _blockedDateRepository.FindAsync(bd => 
                bd.AuditoriumId == auditorium.Id && bd.Date.Date == parsedDate.Date);
            
            if (existingBlockedDate.Any())
            {
                throw new ApplicationException("This date is already blocked for this auditorium.");
            }

            // Check if there are existing bookings on this date
            var existingBookings = await _bookingRepository.GetAll()
                .Where(b => b.AuditoriumId == auditorium.Id && 
                           b.EventDate.Date == parsedDate.Date &&
                           b.Status != BookingStatus.Cancelled && 
                           b.Status != BookingStatus.Rejected)
                .ToListAsync();

            if (existingBookings.Any())
            {
                var bookingDetails = string.Join(", ", existingBookings.Select(b => 
                    $"{b.StartTime:HH:mm}-{b.EndTime:HH:mm}"));
                throw new ApplicationException($"Cannot block {parsedDate:yyyy-MM-dd} - There are existing bookings: {bookingDetails}");
            }

            // Validate date is not in the past
            if (parsedDate.Date < DateTime.Today)
            {
                throw new ApplicationException("Cannot block dates in the past.");
            }

            var blockedDate = new BlockedDate
            {
                Date = parsedDate.Date,
                Reason = request.Reason,
                AuditoriumId = auditorium.Id,
                CreatedAt = DateTime.UtcNow
            };

            await _blockedDateRepository.AddAsync(blockedDate);
            await _blockedDateRepository.SaveChangesAsync();

            return new BlockedDateResponseDto
            {
                Id = blockedDate.Id,
                Date = blockedDate.Date,
                Reason = blockedDate.Reason,
                AuditoriumId = blockedDate.AuditoriumId,
                AuditoriumName = auditorium.Name ?? string.Empty
            };
        }

        public async Task<BlockedDateResponseDto> UpdateBlockedDateAsync(int blockedDateId, BlockedDateRequestDto request, Guid ownerId)
        {
            // Parse the date string to DateTime
            if (!DateTime.TryParse(request.Date, out DateTime parsedDate))
            {
                throw new ApplicationException("The selected date format is invalid. Please use YYYY-MM-DD format.");
            }

            var blockedDate = await _blockedDateRepository.GetByIdAsync(blockedDateId);
            if (blockedDate == null)
            {
                throw new ApplicationException("Blocked date not found.");
            }

            // Validate auditorium exists and user owns it
            var auditorium = await _auditoriumRepository.GetByIdAsync(blockedDate.AuditoriumId);
            if (auditorium == null)
            {
                throw new ApplicationException("Auditorium not found.");
            }

            if (auditorium.OwnerId != ownerId)
            {
                throw new ApplicationException("You can only modify blocked dates for your own auditoriums.");
            }

            // Check if new date conflicts with existing blocked dates
            var conflictingBlockedDate = await _blockedDateRepository.FindAsync(bd => 
                bd.AuditoriumId == blockedDate.AuditoriumId && 
                bd.Id != blockedDateId && 
                bd.Date.Date == parsedDate.Date);
            
            if (conflictingBlockedDate.Any())
            {
                throw new ApplicationException("This date is already blocked for this auditorium.");
            }

            // Validate date is not in the past
            if (parsedDate.Date < DateTime.Today)
            {
                throw new ApplicationException("Cannot block dates in the past.");
            }

            blockedDate.Date = parsedDate.Date;
            blockedDate.Reason = request.Reason;

            await _blockedDateRepository.SaveChangesAsync();

            return new BlockedDateResponseDto
            {
                Id = blockedDate.Id,
                Date = blockedDate.Date,
                Reason = blockedDate.Reason,
                AuditoriumId = blockedDate.AuditoriumId,
                AuditoriumName = auditorium.Name ?? string.Empty
            };
        }

        public async Task DeleteBlockedDateAsync(int blockedDateId, Guid ownerId)
        {
            var blockedDate = await _blockedDateRepository.GetByIdAsync(blockedDateId);
            if (blockedDate == null)
            {
                throw new ApplicationException("Blocked date not found.");
            }

            // Validate auditorium exists and user owns it
            var auditorium = await _auditoriumRepository.GetByIdAsync(blockedDate.AuditoriumId);
            if (auditorium == null)
            {
                throw new ApplicationException("Auditorium not found.");
            }

            if (auditorium.OwnerId != ownerId)
            {
                throw new ApplicationException("You can only delete blocked dates for your own auditoriums.");
            }

            _blockedDateRepository.Remove(blockedDate);
            await _blockedDateRepository.SaveChangesAsync();
        }

        public async Task<bool> IsDateBlockedAsync(int auditoriumId, DateTime date)
        {
            // Get auditorium to find its ID
            var auditorium = await _auditoriumRepository.GetByIdAsync(auditoriumId);
            if (auditorium == null)
            {
                throw new ApplicationException("Auditorium not found.");
            }

            var blockedDate = await _blockedDateRepository.FindAsync(bd => 
                bd.AuditoriumId == auditorium.Id && bd.Date.Date == date.Date);
            
            return blockedDate.Any();
        }

        public async Task<IEnumerable<DateTime>> GetBlockedDatesInRangeAsync(int auditoriumId, DateTime startDate, DateTime endDate)
        {
            // Get auditorium to find its ID
            var auditorium = await _auditoriumRepository.GetByIdAsync(auditoriumId);
            if (auditorium == null)
            {
                throw new ApplicationException("Auditorium not found.");
            }

            var blockedDates = await _blockedDateRepository.FindAsync(bd => 
                bd.AuditoriumId == auditorium.Id && 
                bd.Date.Date >= startDate.Date && 
                bd.Date.Date <= endDate.Date);
            
            return blockedDates.Select(bd => bd.Date.Date).OrderBy(d => d);
        }
    }
}
