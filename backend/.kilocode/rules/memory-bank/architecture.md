# 🏗️ Architecture

## System Architecture
The SmartAuditorium backend follows a Clean Architecture approach, separating concerns into distinct layers:
- **SmartAuditorium.API**: Presentation layer, handles HTTP requests, routing, and serialization. Contains controllers and `Program.cs` setup.
- **SmartAuditorium.Application**: Application layer, contains business logic, DTOs, interfaces for services, and validators. Orchestrates domain entities to perform use cases.
- **SmartAuditorium.Domain**: Domain layer, the core of the business logic. Contains entities, enums, and core interfaces. This layer is independent of other layers.
- **SmartAuditorium.Infrastructure**: Infrastructure layer, handles external concerns like database access (EF Core), external services (Redis), and concrete implementations of interfaces defined in the Domain and Application layers.
- **SmartAuditorium.Shared**: Shared utilities, constants, and helper classes used across multiple layers.

## Source Code Paths
- `SmartAuditorium.sln`: Main solution file.
- `SmartAuditorium.API/`: Web API project.
  - `Program.cs`: Application entry point, service registration, middleware configuration.
  - `appsettings.json`: Configuration settings.
- `SmartAuditorium.Application/`: Application layer project.
- `SmartAuditorium.Domain/`: Domain layer project.
  - `Entities/AuditoriumUser.cs`: Base user entity.
- `SmartAuditorium.Infrastructure/`: Infrastructure layer project.
  - `Persistence/SmartAuditoriumContext.cs`: Entity Framework Core DbContext.
- `SmartAuditorium.Shared/`: Shared project.

## Key Technical Decisions
- **Clean Architecture**: Promotes separation of concerns, testability, and maintainability.
- **ASP.NET Core Web API**: Robust framework for building RESTful services.
- **Entity Framework Core**: ORM for database interaction.
- **JWT Authentication**: Secure token-based authentication.
- **In-memory Refresh Token Store**: For managing refresh tokens.
- **SQLite**: Initial database choice for simplicity in development.
- **Swagger/OpenAPI**: For API documentation and testing.
- **CORS**: Configured to allow cross-origin requests.

## Design Patterns in Use
- **Repository Pattern**: For abstracting data access.
- **Dependency Injection**: Used extensively throughout the application for loose coupling.
- **Mediator Pattern**: (Planned) Potentially for handling commands and queries in the application layer.

## Component Relationships
- `SmartAuditorium.API` references `SmartAuditorium.Infrastructure`.
- `SmartAuditorium.Application` references `SmartAuditorium.Domain`.
- `SmartAuditorium.Infrastructure` references `SmartAuditorium.Domain`.
- `SmartAuditorium.API` references `SmartAuditorium.Application` (implicitly through controller dependencies).
- `SmartAuditorium.Shared` is referenced by all other projects as needed.

## Critical Implementation Paths
- User Authentication and Authorization flow.
- Auditorium Booking and conflict resolution.
- Database migrations and schema management.