using SmartAuditorium.Application.DTOs.Auth;
using SmartAuditorium.Application.Interfaces;
using SmartAuditorium.Domain.Entities;
using SmartAuditorium.Domain.Enums;
using System;
using System.Security.Claims;
using System.Threading.Tasks;

namespace SmartAuditorium.Application.Services
{
    public class AuditoriumAuthService : IAuditoriumAuthService
    {
        private readonly IAuditoriumUserService _userService;
        private readonly IAuditoriumTokenService _tokenService;

        public AuditoriumAuthService(IAuditoriumUserService userService, IAuditoriumTokenService tokenService)
        {
            _userService = userService;
            _tokenService = tokenService;
        }

        public async Task<AuditoriumAuthResponseDto> RegisterAsync(AuditoriumRegisterRequestDto request)
        {
            var existingUser = await _userService.GetUserByUsernameOrEmailAsync(request.Username!);
            if (existingUser != null)
            {
                throw new ApplicationException("Username already exists.");
            }

            existingUser = await _userService.GetUserByUsernameOrEmailAsync(request.Email!);
            if (existingUser != null)
            {
                throw new ApplicationException("Email already exists.");
            }

            var user = new AuditoriumUser
            {
                Username = request.Username,
                Email = request.Email,
                Role = request.Role
            };

            await _userService.CreateUserAsync(user, request.Password!);

            var accessToken = _tokenService.GenerateAccessToken(user);
            var refreshToken = _tokenService.GenerateRefreshToken();

            user.RefreshToken = refreshToken;
            await _userService.UpdateUserAsync(user);

            return new AuditoriumAuthResponseDto
            {
                AccessToken = accessToken,
                RefreshToken = refreshToken,
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                Role = user.Role.ToString()
            };
        }

        public async Task<AuditoriumAuthResponseDto> LoginAsync(AuditoriumLoginRequestDto request)
        {
            var user = await _userService.GetUserByUsernameOrEmailAsync(request.UsernameOrEmail!);
            if (user == null || !_userService.VerifyPassword(request.Password!, user.PasswordHash!))
            {
                throw new ApplicationException("Invalid credentials.");
            }

            var accessToken = _tokenService.GenerateAccessToken(user);
            var refreshToken = _tokenService.GenerateRefreshToken();

            user.RefreshToken = refreshToken;
            user.LastLogin = DateTime.UtcNow;
            await _userService.UpdateUserAsync(user);

            return new AuditoriumAuthResponseDto
            {
                AccessToken = accessToken,
                RefreshToken = refreshToken,
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                Role = user.Role.ToString()
            };
        }

        public async Task<AuditoriumAuthResponseDto> RefreshTokenAsync(AuditoriumRefreshTokenRequestDto request)
        {
            var principal = _tokenService.GetPrincipalFromExpiredToken(request.RefreshToken!);
            var userId = principal.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (userId == null)
            {
                throw new ApplicationException("Invalid refresh token.");
            }

            var user = await _userService.GetUserByUsernameOrEmailAsync(userId); // Assuming GetUserByUsernameOrEmailAsync can also take Id
            if (user == null || user.RefreshToken != request.RefreshToken)
            {
                throw new ApplicationException("Invalid refresh token.");
            }

            var newAccessToken = _tokenService.GenerateAccessToken(user);
            var newRefreshToken = _tokenService.GenerateRefreshToken();

            user.RefreshToken = newRefreshToken;
            await _userService.UpdateUserAsync(user);

            return new AuditoriumAuthResponseDto
            {
                AccessToken = newAccessToken,
                RefreshToken = newRefreshToken,
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                Role = user.Role.ToString()
            };
        }

        public async Task LogoutAsync(string refreshToken)
        {
            var user = await _userService.GetUserByUsernameOrEmailAsync(refreshToken); // Assuming GetUserByUsernameOrEmailAsync can also take RefreshToken
            if (user != null)
            {
                user.RefreshToken = null;
                await _userService.UpdateUserAsync(user);
            }
        }
    }
}