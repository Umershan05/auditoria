using SmartAuditorium.Application.DTOs.Auditorium;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace SmartAuditorium.Application.Interfaces
{
    public interface IAuditoriumService
    {
        Task<IEnumerable<AuditoriumResponseDto>> GetAllAsync();
        Task<AuditoriumResponseDto> GetByIdAsync(int id);
        Task<IEnumerable<AuditoriumResponseDto>> GetByOwnerAsync(Guid ownerId);
        Task<AuditoriumResponseDto> CreateAsync(AuditoriumRequestDto request, Guid ownerId, List<string>? imagePaths = null);
        Task UpdateAsync(int id, AuditoriumRequestDto request, List<string>? imagePaths = null);
        Task DeleteAsync(int id);
        Task AddImageToAuditoriumAsync(int auditoriumId, string imagePath);
    }
}