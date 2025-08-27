using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using SmartAuditorium.Application.Interfaces;
using SmartAuditorium.Application.Services;
using SmartAuditorium.Infrastructure.Persistence;
using SmartAuditorium.Infrastructure.Repositories;
using SmartAuditorium.Infrastructure.Services;
using SmartAuditorium.API.Extensions;
using System.Text;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Http.Features;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter());
    });
builder.Services.AddHttpContextAccessor();
builder.Services.Configure<FormOptions>(options =>
{
    options.MultipartBodyLengthLimit = 104857600; // 100MB limit
});


builder.Services.AddDbContext<SmartAuditoriumContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Register custom services
builder.Services.AddScoped<IAuditoriumUserService, AuditoriumUserService>();
builder.Services.AddScoped<IAuditoriumTokenService, AuditoriumTokenService>();
builder.Services.AddScoped<IAuditoriumAuthService, AuditoriumAuthService>();
builder.Services.AddScoped<IAuditoriumService>(provider => 
    new AuditoriumService(
        provider.GetRequiredService<IRepository<SmartAuditorium.Domain.Entities.Auditorium>>(),
        provider.GetRequiredService<IRepository<SmartAuditorium.Domain.Entities.Image>>(),
        provider.GetRequiredService<IRepository<SmartAuditorium.Domain.Entities.BlockedDate>>()
    ));
builder.Services.AddScoped<IBlockedDateService, BlockedDateService>();
builder.Services.AddScoped<IAuditoriumBookingService, AuditoriumBookingService>();
builder.Services.AddScoped(typeof(IRepository<>), typeof(Repository<>));

// Configure JWT Authentication
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
}).AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"],
        ValidAudience = builder.Configuration["Jwt:Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]!))
    };
});

builder.Services.AddAuthorization();

var app = builder.Build();

// Seed admin user
await app.SeedAdminUser();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// CORS must be configured before routing and authentication
app.UseCors(builder => builder
    .AllowAnyOrigin()
    .AllowAnyMethod()
    .AllowAnyHeader()
    .WithExposedHeaders("Content-Disposition"));

app.UseRouting();
app.UseAuthentication();
app.UseAuthorization();
app.UseHttpsRedirection();

// Add static files middleware for serving uploaded images
app.UseStaticFiles();

app.MapControllers();
app.Run();
