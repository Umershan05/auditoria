# SmartAuditorium - Frontend

A React TypeScript application for booking auditoriums and venues with a complete authentication system.

## Features

### Authentication System
- **User Registration**: Create accounts with roles (user, owner, admin)
- **User Login**: Secure authentication with JWT tokens
- **Token Management**: Automatic token refresh and localStorage storage
- **Role-based Access Control**: Different permissions for different user types

### API Endpoints
The frontend connects to a backend at `http://localhost:5013` with the following endpoints:

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Token refresh
- `POST /api/auth/logout` - User logout

### User Roles

1. **User** - Can book venues and manage bookings
2. **Owner** - Can list and manage their own venues
3. **Admin** - Full system access and management capabilities

### Route Protection

- **Public Routes**: Homepage, Login, Register
- **Protected Routes**: Dashboard (requires authentication)
- **Role-based Routes**: Admin panel, Owner panel

## Project Structure

```
src/
├── components/
│   ├── Auth/
│   │   ├── Login.tsx          # Login form component
│   │   ├── Register.tsx       # Registration form component
│   │   └── AuthModal.tsx      # Modal wrapper for auth forms
│   ├── Dashboard/
│   │   └── Dashboard.tsx      # User dashboard with role display
│   ├── Guards/
│   │   └── RouteGuard.tsx     # Route protection components
│   └── Layout/
│       └── Header.tsx         # Navigation header with user info
├── contexts/
│   └── AuthContext.tsx        # Authentication context and state
├── services/
│   └── authService.ts         # API service for authentication
├── types/
│   └── index.ts               # TypeScript interfaces
└── pages/
    ├── HomePage.tsx           # Main landing page
    ├── LoginPage.tsx          # Dedicated login page
    └── RegisterPage.tsx       # Dedicated registration page
```

## Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm run dev
   ```

3. **Access the Application**
   - Frontend: http://localhost:5174 (or the port shown in terminal)
   - Backend: http://localhost:5013 (must be running)

## Authentication Flow

1. **Registration**: Users can create accounts with name, email, password, and role
2. **Login**: Users authenticate with email and password
3. **Token Storage**: Access and refresh tokens are stored in localStorage
4. **Automatic Refresh**: Tokens are automatically refreshed when expired
5. **Logout**: Tokens are cleared from localStorage and backend

## Route Guards

The application uses route guards to protect different areas:

- `PublicRoute`: No restrictions
- `ProtectedRoute`: Requires authentication
- `UserOnlyRoute`: Requires user, owner, or admin role
- `OwnerOnlyRoute`: Requires owner or admin role
- `AdminOnlyRoute`: Requires admin role only

## Usage Examples

### Protected Route
```tsx
import { ProtectedRoute } from './components/Guards/RouteGuard';

<Route 
  path="/dashboard" 
  element={
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  } 
/>
```

### Role-based Route
```tsx
import { AdminOnlyRoute } from './components/Guards/RouteGuard';

<Route 
  path="/admin" 
  element={
    <AdminOnlyRoute>
      <AdminPanel />
    </AdminOnlyRoute>
  } 
/>
```

### Using Authentication Context
```tsx
import { useAuth } from '../contexts/AuthContext';

const { user, login, logout, isLoading } = useAuth();

if (user) {
  console.log(`Logged in as ${user.name} (${user.role})`);
}
```

## Security Features

- JWT token-based authentication
- Automatic token refresh
- Role-based access control
- Secure localStorage token storage
- Protected API endpoints

## Development

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Routing**: React Router DOM
- **State Management**: React Context API

## Backend Requirements

The backend should implement the following endpoints:

- `POST /api/auth/register` - Accepts: `{ name, email, password, role }`
- `POST /api/auth/login` - Accepts: `{ email, password }`
- `POST /api/auth/refresh` - Accepts: `{ refreshToken }`
- `POST /api/auth/logout` - Accepts: `{ refreshToken }`

All endpoints should return appropriate HTTP status codes and error messages.
