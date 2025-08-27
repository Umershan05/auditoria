export interface User {
  id: string; // UUID from backend
  username: string;
  email: string;
  role: number; // Frontend always stores as number
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  id: string; // UUID from backend
  username: string;
  email: string;
  role: number | string; // Backend can return either number or string
}

export interface LoginRequest {
  usernameOrEmail: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  username: string;
  password: string;
  role: number;
}

export interface Auditorium {
  id: string;
  ownerId: string;
  name: string;
  location: {
    address: string;
    lat: number;
    lng: number;
  };
  capacity: number;
  images: string[];
  pricePerHour: number;
  description: string;
  amenities: string[];
  isApproved: boolean;
}

// Backend request format for creating bookings
export interface CreateBookingRequest {
  auditoriumId: number;
  eventDate: string;
  eventType: string;
  startTime: string;
  endTime: string;
  expectedGuestCount: number;
  specialRequests?: string;
}

// Backend response format for bookings
export interface Booking {
  id: string;
  userId: string;
  auditoriumId: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  totalPrice: number;
  eventType: string;
  expectedGuestCount: number;
  specialRequests?: string;
  createdAt: string;
  auditoriumName?: string;
  userName?: string;
}

export interface BlockedDate {
  id: number;
  auditoriumId: string;
  date: string;
  // reason?: string; // Temporarily commented out until backend is updated
  auditoriumName?: string;
}

export interface SearchFilters {
  location: string;
  date: string;
  capacity: number;
  maxPrice: number;
}

// Backend request format for auditoriums
export interface AuditoriumRequest {
  name: string;
  capacity: number;
  price: number;
  location: string;
  images?: File[]; // Add images for creation
}

// Backend response format for auditoriums (what the API actually returns)
export interface AuditoriumResponse {
  id: string;
  name: string;
  capacity: number;
  price: number;
  location: string;
  ownerId?: string; // Optional for now, backend should provide this
  imageUrls?: string[]; // URLs of uploaded images (backend field name)
  images?: string[]; // Alternative field name for compatibility
  blockedDates?: BlockedDate[]; // Blocked dates for this auditorium
}