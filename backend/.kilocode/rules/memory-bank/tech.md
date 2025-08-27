# 🛠️ Technologies

## Technologies Used
- **ASP.NET Core 8.0 Web API**: For building the backend RESTful services.
- **C#**: The primary programming language.
- **Entity Framework Core**: ORM for database interactions.
- **SQL Server**: Database system (configured via `Microsoft.EntityFrameworkCore.SqlServer`).
- **JWT Authentication**: For secure token-based authentication.
- **FluentValidation**: For input validation.
- **Serilog**: For logging.
- **StackExchange.Redis**: For Redis integration (e.g., caching, refresh token store).
- **Swagger/OpenAPI**: For API documentation and testing.

## Development Setup
- **.NET SDK 8.0**: Required to build and run the application.
- **Visual Studio / VS Code**: Recommended IDEs.
- **SQL Server LocalDB / Dockerized SQL Server**: For local database development.

## Technical Constraints
- Adherence to Clean Architecture principles.
- RESTful API design.
- Secure authentication and authorization.

## Dependencies
- `Microsoft.EntityFrameworkCore.SqlServer`
- `Microsoft.AspNetCore.Authentication.JwtBearer`
- `FluentValidation`
- `Serilog.AspNetCore`
- `StackExchange.Redis`

## Tool Usage Patterns
- `dotnet sln add`: To add projects to the solution.
- `dotnet add <project> package <package_name>`: To install NuGet packages.
- `dotnet add <project> reference <project_reference>`: To add project references.