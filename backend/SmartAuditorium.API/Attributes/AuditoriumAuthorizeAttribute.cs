using Microsoft.AspNetCore.Authorization;
using SmartAuditorium.Domain.Enums;
using System.Linq;

namespace SmartAuditorium.API.Attributes
{
    public class AuditoriumAuthorizeAttribute : AuthorizeAttribute
    {
        public AuditoriumAuthorizeAttribute(params AuditoriumRole[] roles)
        {
            Roles = string.Join(",", roles.Select(r => r.ToString()));
        }
    }
}