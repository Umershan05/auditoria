using Microsoft.AspNetCore.Mvc;
using SmartAuditorium.Application.DTOs.Booking;
using SmartAuditorium.Application.Interfaces;
using System;
using System.Security.Claims;
using System.Threading.Tasks;
using SmartAuditorium.API.Attributes;
using SmartAuditorium.Domain.Enums;

namespace SmartAuditorium.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BookingsController : ControllerBase
    {
        private readonly IAuditoriumBookingService _bookingService;

        public BookingsController(IAuditoriumBookingService bookingService)
        {
            _bookingService = bookingService;
        }

        [HttpPost]
        [AuditoriumAuthorize(AuditoriumRole.User)]
        public async Task<IActionResult> CreateBooking([FromBody] AuditoriumBookingRequestDto request)
        {
            try
            {
                var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (userIdClaim == null)
                {
                    return Unauthorized();
                }
                var userId = Guid.Parse(userIdClaim);
                var result = await _bookingService.CreateAsync(request, userId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                // Return validation errors as 400 Bad Request instead of 500 Internal Server Error
                return BadRequest(new { 
                    message = ex.Message,
                    error = "Validation failed",
                    details = ex.Message
                });
            }
        }

        [HttpGet("user")]
        [AuditoriumAuthorize(AuditoriumRole.User)]
        public async Task<IActionResult> GetUserBookings()
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
            {
                return Unauthorized();
            }
            var userId = Guid.Parse(userIdClaim);
            var result = await _bookingService.GetUserBookingsAsync(userId);
            return Ok(result);
        }

        [HttpGet("owner")]
        [AuditoriumAuthorize(AuditoriumRole.Owner)]
        public async Task<IActionResult> GetOwnerBookings()
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
            {
                return Unauthorized();
            }
            var userId = Guid.Parse(userIdClaim);
            var result = await _bookingService.GetOwnerBookingsAsync(userId);
            return Ok(result);
        }

        [HttpPut("{id}/status")]
        [AuditoriumAuthorize(AuditoriumRole.Owner)]
        public async Task<IActionResult> UpdateBookingStatus(int id, [FromBody] BookingUpdateStatusRequestDto request)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
            {
                return Unauthorized();
            }
            var userId = Guid.Parse(userIdClaim);
            var result = await _bookingService.UpdateStatusAsync(id, request, userId);
            if (!result)
            {
                return Forbid();
            }
            return Ok(new { message = "Booking status updated successfully", status = request.Status });
        }

        [HttpDelete("{id}")]
        [AuditoriumAuthorize(AuditoriumRole.User)]
        public async Task<IActionResult> CancelBooking(int id)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
            {
                return Unauthorized();
            }
            var userId = Guid.Parse(userIdClaim);
            var result = await _bookingService.CancelAsync(id, userId);
            if (!result)
            {
                return NotFound();
            }
            return NoContent();
        }
    }
}
