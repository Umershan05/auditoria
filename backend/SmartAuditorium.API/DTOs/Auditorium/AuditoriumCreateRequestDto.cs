using System.Collections.Generic;
using Microsoft.AspNetCore.Http;
using SmartAuditorium.Application.DTOs.Auditorium;

namespace SmartAuditorium.API.DTOs.Auditorium
{
    public class AuditoriumCreateRequestDto
    {
        public AuditoriumRequestDto Auditorium { get; set; } = new AuditoriumRequestDto();
        public List<IFormFile>? Images { get; set; }
    }
}