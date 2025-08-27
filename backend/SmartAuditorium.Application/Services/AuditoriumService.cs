using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using SmartAuditorium.Application.DTOs.Auditorium;
using SmartAuditorium.Application.Interfaces;
using SmartAuditorium.Domain.Entities;
using SmartAuditorium.Domain.Enums;
using System.ComponentModel;

namespace SmartAuditorium.Application.Services
{
    public class AuditoriumService : IAuditoriumService
    {
        private readonly IRepository<Auditorium> _auditoriumRepository;
        private readonly IRepository<Image> _imageRepository;
        private readonly IRepository<BlockedDate> _blockedDateRepository;

        public AuditoriumService(IRepository<Auditorium> auditoriumRepository, IRepository<Image> imageRepository, IRepository<BlockedDate> blockedDateRepository)
        {
            _auditoriumRepository = auditoriumRepository;
            _imageRepository = imageRepository;
            _blockedDateRepository = blockedDateRepository;
        }

        public async Task<IEnumerable<AuditoriumResponseDto>> GetAllAsync()
        {
            var auditoriums = await _auditoriumRepository.GetAllAsync();
            var auditoriumResponseDtos = new List<AuditoriumResponseDto>();

            foreach (var auditorium in auditoriums)
            {
                var images = await _imageRepository.FindAsync(i => i.AuditoriumId == auditorium.Id);
                // Temporarily commented out until database is updated
                // var blockedDates = await _blockedDateRepository.FindAsync(bd => bd.AuditoriumId == auditorium.Id);
                
                auditoriumResponseDtos.Add(new AuditoriumResponseDto
                {
                    Id = auditorium.Id,
                    Name = auditorium.Name,
                    Capacity = auditorium.Capacity,
                    Price = auditorium.Price,
                    Location = auditorium.Location,
                    OwnerId = auditorium.OwnerId,
                    ImageUrls = images.Select(i => i.FilePath).Where(p => p != null).ToList()!,
                    BlockedDates = new List<BlockedDateResponseDto>() // Temporarily empty until database is updated
                });
            }
            return auditoriumResponseDtos;
        }

        public async Task<AuditoriumResponseDto> GetByIdAsync(int id)
        {
            var auditorium = await _auditoriumRepository.GetByIdAsync(id);
            if (auditorium == null)
            {
                return null!;
            }

            var images = await _imageRepository.FindAsync(i => i.AuditoriumId == auditorium.Id);
            // Temporarily commented out until database is updated
            // var blockedDates = await _blockedDateRepository.FindAsync(bd => bd.AuditoriumId == auditorium.Id);

            return new AuditoriumResponseDto
            {
                Id = auditorium.Id,
                Name = auditorium.Name,
                Capacity = auditorium.Capacity,
                Price = auditorium.Price,
                Location = auditorium.Location,
                OwnerId = auditorium.OwnerId,
                ImageUrls = images.Select(i => i.FilePath).Where(p => p != null).ToList()!,
                BlockedDates = new List<BlockedDateResponseDto>() // Temporarily empty until database is updated
            };
        }

        public async Task<IEnumerable<AuditoriumResponseDto>> GetByOwnerAsync(Guid ownerId)
        {
            var auditoriums = await _auditoriumRepository.FindAsync(a => a.OwnerId == ownerId);
            var auditoriumResponseDtos = new List<AuditoriumResponseDto>();

            foreach (var auditorium in auditoriums)
            {
                var images = await _imageRepository.FindAsync(i => i.AuditoriumId == auditorium.Id);
                // Temporarily commented out until database is updated
                // var blockedDates = await _blockedDateRepository.FindAsync(bd => bd.AuditoriumId == auditorium.Id);
                
                auditoriumResponseDtos.Add(new AuditoriumResponseDto
                {
                    Id = auditorium.Id,
                    Name = auditorium.Name,
                    Capacity = auditorium.Capacity,
                    Price = auditorium.Price,
                    Location = auditorium.Location,
                    OwnerId = auditorium.OwnerId,
                    ImageUrls = images.Select(i => i.FilePath).Where(p => p != null).ToList()!,
                    BlockedDates = new List<BlockedDateResponseDto>() // Temporarily empty until database is updated
                });
            }
            return auditoriumResponseDtos;
        }

        public async Task<AuditoriumResponseDto> CreateAsync(AuditoriumRequestDto request, Guid ownerId, List<string>? imagePaths = null)
        {
            var auditorium = new Auditorium
            {
                Name = request.Name,
                Capacity = request.Capacity,
                Price = request.Price,
                Location = request.Location,
                OwnerId = ownerId
            };

            await _auditoriumRepository.AddAsync(auditorium);
            await _auditoriumRepository.SaveChangesAsync();

            if (imagePaths != null && imagePaths.Any())
            {
                foreach (var imagePath in imagePaths)
                {
                    var image = new Image
                    {
                        FilePath = imagePath,
                        AuditoriumId = auditorium.Id
                    };
                    await _imageRepository.AddAsync(image);
                }
                await _imageRepository.SaveChangesAsync();
            }

            return new AuditoriumResponseDto
            {
                Id = auditorium.Id,
                Name = auditorium.Name,
                Capacity = auditorium.Capacity,
                Price = request.Price,
                Location = request.Location,
                OwnerId = auditorium.OwnerId,
                ImageUrls = imagePaths ?? new List<string>(),
                BlockedDates = new List<BlockedDateResponseDto>()
            };
        }

        public async Task UpdateAsync(int id, AuditoriumRequestDto request, List<string>? imagePaths = null)
        {
            var auditorium = await _auditoriumRepository.GetByIdAsync(id);
            if (auditorium == null)
            {
                throw new ApplicationException("Auditorium not found.");
            }

            auditorium.Name = request.Name;
            auditorium.Capacity = request.Capacity;
            auditorium.Price = request.Price;
            auditorium.Location = request.Location;

            await _auditoriumRepository.SaveChangesAsync();

            // Handle image updates if provided
            if (imagePaths != null && imagePaths.Any())
            {
                // Remove existing images for this auditorium
                var existingImages = await _imageRepository.FindAsync(i => i.AuditoriumId == auditorium.Id);
                foreach (var existingImage in existingImages)
                {
                    _imageRepository.Remove(existingImage);
                }
                await _imageRepository.SaveChangesAsync();

                // Add new images
                foreach (var imagePath in imagePaths)
                {
                    var image = new Image
                    {
                        FilePath = imagePath,
                        AuditoriumId = auditorium.Id
                    };
                    await _imageRepository.AddAsync(image);
                }
                await _imageRepository.SaveChangesAsync();
            }
        }

        public async Task DeleteAsync(int id)
        {
            var auditorium = await _auditoriumRepository.GetByIdAsync(id);
            if (auditorium != null)
            {
                _auditoriumRepository.Remove(auditorium);
                await _auditoriumRepository.SaveChangesAsync();
            }
        }

        public async Task AddImageToAuditoriumAsync(int auditoriumId, string imagePath)
        {
            var auditorium = await _auditoriumRepository.GetByIdAsync(auditoriumId);
            if (auditorium == null)
            {
                throw new ApplicationException("Auditorium not found.");
            }

            var image = new Image
            {
                FilePath = imagePath,
                AuditoriumId = auditoriumId
            };

            await _imageRepository.AddAsync(image);
            await _imageRepository.SaveChangesAsync();
        }
    }
}