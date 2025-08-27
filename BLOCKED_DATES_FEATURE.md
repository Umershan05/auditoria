# Blocked Dates Feature Implementation

## Overview
The Blocked Dates feature allows auditorium owners to block specific dates for their venues, preventing bookings on those days. This is useful for maintenance, private events, or any other reason an owner might want to make their venue unavailable.

## Backend Implementation

### 1. Domain Layer
- **BlockedDate Entity**: Enhanced with `Reason` and `CreatedAt` fields
- **Validation**: Ensures dates cannot be blocked in the past
- **Relationships**: Properly linked to Auditorium entity

### 2. Application Layer
- **IBlockedDateService**: Interface defining all blocked date operations
- **BlockedDateService**: Implementation with business logic and validation
- **DTOs**: Request and response DTOs for API communication

### 3. Infrastructure Layer
- **Database Context**: Updated to include BlockedDate DbSet
- **Migrations**: New migration for entity updates
- **Repository Pattern**: Generic repository for data access

### 4. API Layer
- **BlockedDateController**: RESTful endpoints for CRUD operations
- **Authorization**: Only auditorium owners can manage blocked dates
- **Validation**: Comprehensive input validation and error handling

## Frontend Implementation

### 1. Components
- **BlockedDateManager**: Main component for managing blocked dates
- **Integration**: Seamlessly integrated into AuditoriumDetails page

### 2. Services
- **blockedDateService**: Frontend service for API communication
- **Type Safety**: Full TypeScript support with proper interfaces

### 3. User Experience
- **Calendar Interface**: Date picker for selecting blocked dates
- **Form Validation**: Client-side validation with user feedback
- **Responsive Design**: Mobile-friendly interface

## API Endpoints

### GET /api/blockeddate/auditorium/{auditoriumId}
- **Purpose**: Retrieve all blocked dates for an auditorium
- **Access**: Public (for viewing availability)
- **Response**: Array of BlockedDateResponseDto

### POST /api/blockeddate/auditorium/{auditoriumId}
- **Purpose**: Create a new blocked date
- **Access**: Auditorium owners only
- **Body**: BlockedDateRequestDto (date, reason)
- **Response**: Created BlockedDateResponseDto

### PUT /api/blockeddate/{id}
- **Purpose**: Update an existing blocked date
- **Access**: Auditorium owners only
- **Body**: BlockedDateRequestDto (date, reason)
- **Response**: Updated BlockedDateResponseDto

### DELETE /api/blockeddate/{id}
- **Purpose**: Delete a blocked date
- **Access**: Auditorium owners only
- **Response**: 204 No Content

### GET /api/blockeddate/auditorium/{auditoriumId}/check/{date}
- **Purpose**: Check if a specific date is available
- **Access**: Public
- **Response**: Boolean (true if available, false if blocked)

### GET /api/blockeddate/auditorium/{auditoriumId}/range
- **Purpose**: Get blocked dates within a date range
- **Access**: Public
- **Query Parameters**: startDate, endDate
- **Response**: Array of blocked dates

## Business Rules

### 1. Date Validation
- Cannot block dates in the past
- Cannot block the same date twice for the same auditorium
- Date is stored as date only (no time component)

### 2. Authorization
- Only auditorium owners can create, update, or delete blocked dates
- Users can view blocked dates for availability checking
- Admin users have full access

### 3. Data Integrity
- Blocked dates are automatically linked to auditoriums
- Cascade deletion when auditorium is removed
- Audit trail with creation timestamps

## Database Schema

```sql
CREATE TABLE BlockedDates (
    Id INT PRIMARY KEY IDENTITY(1,1),
    Date DATE NOT NULL,
    Reason NVARCHAR(500) NULL,
    AuditoriumId INT NOT NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    FOREIGN KEY (AuditoriumId) REFERENCES Auditoriums(Id)
);

CREATE INDEX IX_BlockedDates_AuditoriumId ON BlockedDates(AuditoriumId);
CREATE INDEX IX_BlockedDates_Date ON BlockedDates(Date);
```

## Usage Examples

### 1. Block a Date for Maintenance
```typescript
const blockedDate = await blockedDateService.createBlockedDate(auditoriumId, {
  date: '2025-01-25',
  reason: 'Annual maintenance and cleaning'
});
```

### 2. Check Date Availability
```typescript
const isAvailable = await blockedDateService.checkDateAvailability(
  auditoriumId, 
  '2025-01-25'
);
```

### 3. Get Blocked Dates for Calendar
```typescript
const blockedDates = await blockedDateService.getBlockedDatesInRange(
  auditoriumId,
  '2025-01-01',
  '2025-01-31'
);
```

## Security Considerations

### 1. Input Validation
- Date format validation
- Reason length limits (500 characters)
- SQL injection prevention through Entity Framework

### 2. Authorization
- JWT token validation
- Role-based access control
- Owner verification for all operations

### 3. Data Protection
- HTTPS enforcement
- CORS configuration
- Rate limiting (if implemented)

## Testing

### 1. Unit Tests
- Service layer business logic
- Validation rules
- Authorization checks

### 2. Integration Tests
- API endpoint functionality
- Database operations
- Service dependencies

### 3. End-to-End Tests
- Complete user workflows
- Frontend-backend integration
- Cross-browser compatibility

## Future Enhancements

### 1. Recurring Blocked Dates
- Weekly/monthly patterns
- Holiday calendars
- Seasonal availability

### 2. Advanced Scheduling
- Time-based blocking (specific hours)
- Partial day availability
- Buffer times between bookings

### 3. Notifications
- Email alerts for blocked dates
- Calendar integration
- Mobile push notifications

### 4. Analytics
- Blocked date patterns
- Revenue impact analysis
- Availability optimization

## Deployment Notes

### 1. Database Migration
```bash
dotnet ef database update
```

### 2. Environment Variables
- Ensure JWT configuration is set
- Database connection strings
- CORS origins

### 3. Frontend Build
```bash
npm run build
npm run preview
```

## Troubleshooting

### 1. Common Issues
- **Date Format Errors**: Ensure ISO date format (YYYY-MM-DD)
- **Authorization Failures**: Check JWT token and user role
- **Database Constraints**: Verify auditorium exists before blocking dates

### 2. Debug Information
- Enable detailed logging in development
- Check API response status codes
- Validate request payloads

### 3. Performance
- Monitor database query performance
- Consider caching for frequently accessed data
- Optimize date range queries

## Support

For technical support or feature requests, please refer to the project documentation or contact the development team.
