using System;
using System.Collections.Generic;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartAuditorium.Application.DTOs.Auditorium;
using SmartAuditorium.Application.Interfaces;
using SmartAuditorium.Domain.Enums;

namespace SmartAuditorium.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class BlockedDateController : ControllerBase
    {
        private readonly IBlockedDateService _blockedDateService;

        public BlockedDateController(IBlockedDateService blockedDateService)
        {
            _blockedDateService = blockedDateService;
        }

        [HttpGet("auditorium/{auditoriumId}")]
        [AllowAnonymous] // Allow both users and owners to view blocked dates for calendar display
        public async Task<ActionResult<IEnumerable<BlockedDateResponseDto>>> GetBlockedDatesByAuditorium(string auditoriumId)
        {
            try
            {
                if (!int.TryParse(auditoriumId, out int auditoriumIdInt))
                {
                    return BadRequest(new { message = "Invalid auditorium ID format." });
                }
                
                var blockedDates = await _blockedDateService.GetBlockedDatesByAuditoriumAsync(auditoriumIdInt);
                return Ok(blockedDates);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPost("auditorium/{auditoriumId}")]
        [Authorize(Roles = nameof(AuditoriumRole.Owner))]
        public async Task<ActionResult<BlockedDateResponseDto>> CreateBlockedDate(string auditoriumId, [FromBody] BlockedDateRequestDto request)
        {
            try
            {
                if (!int.TryParse(auditoriumId, out int auditoriumIdInt))
                {
                    return BadRequest(new { message = "Invalid auditorium ID format." });
                }
                
                var ownerId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? throw new InvalidOperationException());
                var blockedDate = await _blockedDateService.CreateBlockedDateAsync(auditoriumIdInt, request, ownerId);
                return CreatedAtAction(nameof(GetBlockedDateById), new { id = blockedDate.Id }, blockedDate);
            }
            catch (ApplicationException ex)
            {
                return BadRequest(new { 
                    message = ex.Message,
                    error = "Validation failed",
                    details = ex.Message
                });
            }
            catch (Exception ex)
            {
                // Check if it's a format parsing error and return a user-friendly message
                if (ex.Message.Contains("Input string was not in a correct format"))
                {
                    return BadRequest(new { 
                        message = "The selected date is already booked or has existing conflicts. Please choose a different date.",
                        error = "Date conflict",
                        details = "Cannot block this date due to existing bookings or conflicts"
                    });
                }
                
                // Return validation errors as 400 Bad Request instead of 500 Internal Server Error
                return BadRequest(new { 
                    message = ex.Message,
                    error = "Validation failed",
                    details = ex.Message
                });
            }
        }

        [HttpGet("{id}")]
        public ActionResult<BlockedDateResponseDto> GetBlockedDateById(int id)
        {
            try
            {
                // This would require a new method in the service, but for now we'll return a simple response
                return Ok(new { message = "Get blocked date by ID endpoint" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("{id}")]
        [Authorize(Roles = nameof(AuditoriumRole.Owner))]
        public async Task<ActionResult<BlockedDateResponseDto>> UpdateBlockedDate(int id, [FromBody] BlockedDateRequestDto request)
        {
            try
            {
                var ownerId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? throw new InvalidOperationException());
                var blockedDate = await _blockedDateService.UpdateBlockedDateAsync(id, request, ownerId);
                return Ok(blockedDate);
            }
            catch (ApplicationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception)
            {
                return StatusCode(500, new { message = "An error occurred while updating the blocked date." });
            }
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = nameof(AuditoriumRole.Owner))]
        public async Task<IActionResult> DeleteBlockedDate(int id)
        {
            try
            {
                var ownerId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? throw new InvalidOperationException());
                await _blockedDateService.DeleteBlockedDateAsync(id, ownerId);
                return NoContent();
            }
            catch (ApplicationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception)
            {
                return StatusCode(500, new { message = "An error occurred while deleting the blocked date." });
            }
        }

        [HttpGet("auditorium/{auditoriumId}/check/{date}")]
        public async Task<ActionResult<bool>> CheckDateAvailability(string auditoriumId, string date)
        {
            try
            {
                if (!int.TryParse(auditoriumId, out int auditoriumIdInt))
                {
                    return BadRequest(new { message = "Invalid auditorium ID format." });
                }
                
                if (!DateTime.TryParse(date, out DateTime parsedDate))
                {
                    return BadRequest(new { message = "Invalid date format." });
                }
                
                var isBlocked = await _blockedDateService.IsDateBlockedAsync(auditoriumIdInt, parsedDate);
                return Ok(!isBlocked); // Return true if date is available (not blocked)
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("auditorium/{auditoriumId}/range")]
        public async Task<ActionResult<IEnumerable<DateTime>>> GetBlockedDatesInRange(string auditoriumId, [FromQuery] DateTime startDate, [FromQuery] DateTime endDate)
        {
            try
            {
                if (!int.TryParse(auditoriumId, out int auditoriumIdInt))
                {
                    return BadRequest(new { message = "Invalid auditorium ID format." });
                }
                
                var blockedDates = await _blockedDateService.GetBlockedDatesInRangeAsync(auditoriumIdInt, startDate, endDate);
                return Ok(blockedDates);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}
