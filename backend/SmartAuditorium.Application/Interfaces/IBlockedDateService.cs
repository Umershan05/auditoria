using SmartAuditorium.Application.DTOs.Auditorium;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace SmartAuditorium.Application.Interfaces
{
    public interface IBlockedDateService
    {
        Task<IEnumerable<BlockedDateResponseDto>> GetBlockedDatesByAuditoriumAsync(int auditoriumId);
        Task<BlockedDateResponseDto> CreateBlockedDateAsync(int auditoriumId, BlockedDateRequestDto request, Guid ownerId);
        Task<BlockedDateResponseDto> UpdateBlockedDateAsync(int blockedDateId, BlockedDateRequestDto request, Guid ownerId);
        Task DeleteBlockedDateAsync(int blockedDateId, Guid ownerId);
        Task<bool> IsDateBlockedAsync(int auditoriumId, DateTime date);
        Task<IEnumerable<DateTime>> GetBlockedDatesInRangeAsync(int auditoriumId, DateTime startDate, DateTime endDate);
    }
}
