using System;
using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartAuditorium.Application.DTOs.Auditorium;
using SmartAuditorium.API.DTOs.Auditorium; // Added this line
using SmartAuditorium.Application.Interfaces;
using SmartAuditorium.Domain.Enums;
using Microsoft.AspNetCore.Hosting; // Added this line
using System.IO; // Added this line

namespace SmartAuditorium.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuditoriumsController : ControllerBase
    {
        private readonly IAuditoriumService _auditoriumService;
        private readonly IWebHostEnvironment _webHostEnvironment;
        private readonly IAuditoriumBookingService _auditoriumBookingService;

        public AuditoriumsController(IAuditoriumService auditoriumService, IWebHostEnvironment webHostEnvironment, IAuditoriumBookingService auditoriumBookingService)
        {
            _auditoriumService = auditoriumService;
            _webHostEnvironment = webHostEnvironment;
            _auditoriumBookingService = auditoriumBookingService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<AuditoriumResponseDto>>> GetAll()
        {
            var auditoriums = await _auditoriumService.GetAllAsync();
            return Ok(auditoriums);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<AuditoriumResponseDto>> GetById(string id)
        {
            if (!int.TryParse(id, out int auditoriumId))
            {
                return BadRequest(new { message = "Invalid auditorium ID format." });
            }
            
            var auditorium = await _auditoriumService.GetByIdAsync(auditoriumId);
            if (auditorium == null)
            {
                return NotFound();
            }
            return Ok(auditorium);
        }

        [HttpGet("owner/{ownerId}")]
        [Authorize]
        public async Task<ActionResult<IEnumerable<AuditoriumResponseDto>>> GetByOwner(Guid ownerId)
        {
            // Only allow users to get their own auditoriums
            var currentUserId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? throw new InvalidOperationException());
            if (currentUserId != ownerId)
            {
                return Forbid();
            }

            var auditoriums = await _auditoriumService.GetByOwnerAsync(ownerId);
            return Ok(auditoriums);
        }

        [HttpPost]
        [Authorize(Roles = nameof(AuditoriumRole.Owner))]
        [DisableRequestSizeLimit]
        public async Task<ActionResult<AuditoriumResponseDto>> Create([FromForm] AuditoriumCreateRequestDto request)
        {
            try
            {
                var ownerId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? throw new InvalidOperationException());
                var imagePaths = new List<string>();

                // Log the request details
                Console.WriteLine($"=== CREATE REQUEST DEBUG ===");
                Console.WriteLine($"Create request received - Images count: {request.Images?.Count ?? 0}");
                Console.WriteLine($"WebRootPath: {_webHostEnvironment.WebRootPath}");
                Console.WriteLine($"ContentRootPath: {_webHostEnvironment.ContentRootPath}");
                Console.WriteLine($"Current Directory: {Directory.GetCurrentDirectory()}");

                if (request.Images != null && request.Images.Count > 0)
                {
                    // Validate file types
                    var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif", ".bmp" };
                    foreach (var file in request.Images)
                    {
                        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
                        if (!allowedExtensions.Contains(extension))
                        {
                            return BadRequest($"File type {extension} is not allowed. Allowed types: {string.Join(", ", allowedExtensions)}");
                        }
                    }

                    // Ensure WebRootPath is not null, fallback to ContentRootPath if needed
                    var webRootPath = _webHostEnvironment.WebRootPath ?? _webHostEnvironment.ContentRootPath;
                    var uploadsFolderPath = webRootPath == _webHostEnvironment.WebRootPath 
                        ? Path.Combine(webRootPath, "uploads")  // If WebRootPath exists, just add "uploads"
                        : Path.Combine(webRootPath, "wwwroot", "uploads"); // If using ContentRootPath, add "wwwroot/uploads"
                    Console.WriteLine($"Calculated uploads folder path: {uploadsFolderPath}");
                    Console.WriteLine($"Directory exists before creation: {Directory.Exists(uploadsFolderPath)}");
                    
                    if (!Directory.Exists(uploadsFolderPath))
                    {
                        Directory.CreateDirectory(uploadsFolderPath);
                        Console.WriteLine($"Created uploads directory: {uploadsFolderPath}");
                        Console.WriteLine($"Directory exists after creation: {Directory.Exists(uploadsFolderPath)}");
                    }

                    foreach (var file in request.Images)
                    {
                        if (file.Length > 0)
                        {
                            var fileName = $"{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
                            var filePath = Path.Combine(uploadsFolderPath, fileName);
                            Console.WriteLine($"Processing file: {file.FileName}");
                            Console.WriteLine($"Generated filename: {fileName}");
                            Console.WriteLine($"Full file path: {filePath}");
                            Console.WriteLine($"File size: {file.Length} bytes");

                            try
                            {
                                using (var stream = new FileStream(filePath, FileMode.Create))
                                {
                                    await file.CopyToAsync(stream);
                                }
                                Console.WriteLine($"File saved successfully to: {filePath}");
                                Console.WriteLine($"File exists after save: {System.IO.File.Exists(filePath)}");
                                imagePaths.Add($"/uploads/{fileName}");
                            }
                            catch (Exception fileEx)
                            {
                                Console.WriteLine($"Error saving file: {fileEx.Message}");
                                Console.WriteLine($"Stack trace: {fileEx.StackTrace}");
                                throw;
                            }
                        }
                    }
                }

                Console.WriteLine($"Final image paths: {string.Join(", ", imagePaths)}");
                var createdAuditorium = await _auditoriumService.CreateAsync(request.Auditorium, ownerId, imagePaths);
                Console.WriteLine($"Auditorium created with ID: {createdAuditorium.Id}");
                return CreatedAtAction(nameof(GetById), new { id = createdAuditorium.Id }, createdAuditorium);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"=== CREATE METHOD ERROR ===");
                Console.WriteLine($"Error in Create method: {ex.Message}");
                Console.WriteLine($"Stack trace: {ex.StackTrace}");
                throw;
            }
        }

        [HttpPut("{id}")]
        [Authorize(Roles = nameof(AuditoriumRole.Owner))]
        [DisableRequestSizeLimit]
        public async Task<IActionResult> Update(int id, [FromForm] AuditoriumCreateRequestDto request)
        {
            try
            {
                var ownerId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? throw new InvalidOperationException());
                var imagePaths = new List<string>();

                // Log the request details
                Console.WriteLine($"=== UPDATE REQUEST DEBUG ===");
                Console.WriteLine($"Update request received for ID {id} - Images count: {request.Images?.Count ?? 0}");
                Console.WriteLine($"WebRootPath: {_webHostEnvironment.WebRootPath}");
                Console.WriteLine($"ContentRootPath: {_webHostEnvironment.ContentRootPath}");
                Console.WriteLine($"Current Directory: {Directory.GetCurrentDirectory()}");

                if (request.Images != null && request.Images.Count > 0)
                {
                    // Validate file types
                    var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif", ".bmp" };
                    foreach (var file in request.Images)
                    {
                        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
                        if (!allowedExtensions.Contains(extension))
                        {
                            return BadRequest($"File type {extension} is not allowed. Allowed types: {string.Join(", ", allowedExtensions)}");
                        }
                    }

                    // Ensure WebRootPath is not null, fallback to ContentRootPath if needed
                    var webRootPath = _webHostEnvironment.WebRootPath ?? _webHostEnvironment.ContentRootPath;
                    var uploadsFolderPath = webRootPath == _webHostEnvironment.WebRootPath 
                        ? Path.Combine(webRootPath, "uploads")  // If WebRootPath exists, just add "uploads"
                        : Path.Combine(webRootPath, "wwwroot", "uploads"); // If using ContentRootPath, add "wwwroot/uploads"
                    Console.WriteLine($"Calculated uploads folder path: {uploadsFolderPath}");
                    Console.WriteLine($"Directory exists before creation: {Directory.Exists(uploadsFolderPath)}");
                    
                    if (!Directory.Exists(uploadsFolderPath))
                    {
                        Directory.CreateDirectory(uploadsFolderPath);
                        Console.WriteLine($"Created uploads directory: {uploadsFolderPath}");
                        Console.WriteLine($"Directory exists after creation: {Directory.Exists(uploadsFolderPath)}");
                    }

                    foreach (var file in request.Images)
                    {
                        if (file.Length > 0)
                        {
                            var fileName = $"{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
                            var filePath = Path.Combine(uploadsFolderPath, fileName);
                            Console.WriteLine($"Processing file: {file.FileName}");
                            Console.WriteLine($"Generated filename: {fileName}");
                            Console.WriteLine($"Full file path: {filePath}");
                            Console.WriteLine($"File size: {file.Length} bytes");

                            try
                            {
                                using (var stream = new FileStream(filePath, FileMode.Create))
                                {
                                    await file.CopyToAsync(stream);
                                }
                                Console.WriteLine($"File saved successfully to: {filePath}");
                                Console.WriteLine($"File exists after save: {System.IO.File.Exists(filePath)}");
                                imagePaths.Add($"/uploads/{fileName}");
                            }
                            catch (Exception fileEx)
                            {
                                Console.WriteLine($"Error saving file: {fileEx.Message}");
                                Console.WriteLine($"Stack trace: {fileEx.StackTrace}");
                                throw;
                            }
                        }
                    }
                }

                Console.WriteLine($"Final image paths: {string.Join(", ", imagePaths)}");
                await _auditoriumService.UpdateAsync(id, request.Auditorium, imagePaths);
                Console.WriteLine($"Auditorium updated successfully");
                return NoContent();
            }
            catch (Exception ex)
            {
                Console.WriteLine($"=== UPDATE METHOD ERROR ===");
                Console.WriteLine($"Error in Update method: {ex.Message}");
                Console.WriteLine($"Stack trace: {ex.StackTrace}");
                throw;
            }
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = nameof(AuditoriumRole.Owner))]
        public async Task<IActionResult> Delete(int id)
        {
            await _auditoriumService.DeleteAsync(id);
            return NoContent();
        }

        [HttpPost("{id}/images")]
        [Authorize(Roles = nameof(AuditoriumRole.Owner))]
        public async Task<IActionResult> UploadImage(int id, IFormFile file)
        {
            try
            {
                var auditorium = await _auditoriumService.GetByIdAsync(id);
                if (auditorium == null)
                {
                    return NotFound();
                }

                if (file == null || file.Length == 0)
                {
                    return BadRequest("No file uploaded.");
                }

                // Validate file type
                var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif", ".bmp" };
                var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
                if (!allowedExtensions.Contains(extension))
                {
                    return BadRequest($"File type {extension} is not allowed. Allowed types: {string.Join(", ", allowedExtensions)}");
                }

                // Log the request details
                Console.WriteLine($"UploadImage request received for auditorium {id} - File: {file.FileName}, Size: {file.Length}");
                Console.WriteLine($"WebRootPath: {_webHostEnvironment.WebRootPath}");
                Console.WriteLine($"ContentRootPath: {_webHostEnvironment.ContentRootPath}");

                // Ensure WebRootPath is not null, fallback to ContentRootPath if needed
                var webRootPath = _webHostEnvironment.WebRootPath ?? _webHostEnvironment.ContentRootPath;
                var uploadsFolderPath = webRootPath == _webHostEnvironment.WebRootPath 
                    ? Path.Combine(webRootPath, "uploads")  // If WebRootPath exists, just add "uploads"
                    : Path.Combine(webRootPath, "wwwroot", "uploads"); // If using ContentRootPath, add "wwwroot/uploads"
                Console.WriteLine($"Uploads folder path: {uploadsFolderPath}");
                
                if (!Directory.Exists(uploadsFolderPath))
                {
                    Directory.CreateDirectory(uploadsFolderPath);
                    Console.WriteLine($"Created uploads directory: {uploadsFolderPath}");
                }

                var fileName = $"{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
                var filePath = Path.Combine(uploadsFolderPath, fileName);
                Console.WriteLine($"Saving file: {filePath}");

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await file.CopyToAsync(stream);
                }

                await _auditoriumService.AddImageToAuditoriumAsync(id, $"/uploads/{fileName}");

                return Ok(new { filePath = $"/uploads/{fileName}" });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error in UploadImage method: {ex.Message}");
                Console.WriteLine($"Stack trace: {ex.StackTrace}");
                throw;
            }
        }

        [HttpGet("{id}/availability")]
        public async Task<ActionResult<IEnumerable<object>>> GetAvailability(string id, [FromQuery] string startDate, [FromQuery] string endDate)
        {
            try
            {
                // Parse dates
                if (!DateTime.TryParse(startDate, out var start) || !DateTime.TryParse(endDate, out var end))
                {
                    return BadRequest(new { message = "Invalid date format. Use yyyy-MM-dd" });
                }

                // Parse auditorium ID
                if (!int.TryParse(id, out int auditoriumId))
                {
                    return BadRequest(new { message = "Invalid auditorium ID format." });
                }
                
                // Get all bookings for this auditorium in the date range
                var bookings = await _auditoriumBookingService.GetBookingsByAuditoriumAndDateRangeAsync(auditoriumId, start, end);
                
                // Transform to availability format
                var availability = bookings.Select(booking => new
                {
                    id = booking.Id,
                    date = booking.EventDate.ToString("yyyy-MM-dd"),
                    status = booking.Status.ToString().ToLower(),
                    startTime = booking.StartTime,
                    endTime = booking.EndTime,
                    userName = booking.UserName,
                    eventType = booking.EventType
                });

                return Ok(availability);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while fetching availability." });
            }
        }

        [HttpPost("test-upload")]
        [AllowAnonymous]
        public async Task<IActionResult> TestUpload(IFormFile file)
        {
            try
            {
                if (file == null || file.Length == 0)
                {
                    return BadRequest("No file uploaded.");
                }

                Console.WriteLine($"Test upload - File: {file.FileName}, Size: {file.Length}");
                Console.WriteLine($"WebRootPath: {_webHostEnvironment.WebRootPath}");
                Console.WriteLine($"ContentRootPath: {_webHostEnvironment.ContentRootPath}");

                // Ensure WebRootPath is not null, fallback to ContentRootPath if needed
                var webRootPath = _webHostEnvironment.WebRootPath ?? _webHostEnvironment.ContentRootPath;
                var uploadsFolderPath = webRootPath == _webHostEnvironment.WebRootPath 
                    ? Path.Combine(webRootPath, "uploads")  // If WebRootPath exists, just add "uploads"
                    : Path.Combine(webRootPath, "wwwroot", "uploads"); // If using ContentRootPath, add "wwwroot/uploads"
                Console.WriteLine($"Uploads folder path: {uploadsFolderPath}");
                
                if (!Directory.Exists(uploadsFolderPath))
                {
                    Directory.CreateDirectory(uploadsFolderPath);
                    Console.WriteLine($"Created uploads directory: {uploadsFolderPath}");
                }

                var fileName = $"test_{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
                var filePath = Path.Combine(uploadsFolderPath, fileName);
                Console.WriteLine($"Saving test file: {filePath}");

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await file.CopyToAsync(stream);
                }

                return Ok(new { 
                    message = "Test upload successful",
                    filePath = $"/uploads/{fileName}",
                    fullPath = filePath,
                    webRootPath = _webHostEnvironment.WebRootPath,
                    contentRootPath = _webHostEnvironment.ContentRootPath
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error in TestUpload method: {ex.Message}");
                Console.WriteLine($"Stack trace: {ex.StackTrace}");
                return StatusCode(500, new { error = ex.Message, stackTrace = ex.StackTrace });
            }
        }
    }
}