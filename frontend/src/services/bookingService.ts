import { CreateBookingRequest, Booking } from '../types';

const API_BASE_URL = 'http://localhost:5013/api';

class BookingService {
  private async validateAndRefreshToken(): Promise<boolean> {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token || token.trim() === '') {
        return false;
      }
      
      // Check if token is expired (JWT tokens have expiration)
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const currentTime = Date.now() / 1000;
        
        if (payload.exp && payload.exp < currentTime) {
          console.log('Token is expired, attempting refresh...');
          const { authService } = await import('./authService');
          return await authService.refreshToken();
        }
        
        return true;
      } catch (parseError) {
        console.error('Error parsing token payload:', parseError);
        return false;
      }
    } catch (error) {
      console.error('Token validation error:', error);
      return false;
    }
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };
    
    // Validate and refresh token if needed before making request
    const tokenValid = await this.validateAndRefreshToken();
    
    // Add auth token if available
    const token = localStorage.getItem('accessToken');
    if (token && tokenValid) {
      // Validate token format
      if (token.trim() === '') {
        console.warn('Empty token found in localStorage');
      } else {
        config.headers = {
          ...config.headers,
          'Authorization': `Bearer ${token}`,
        };
        console.log('Auth token added to request:', token.substring(0, 20) + '...');
      }
    } else {
      console.warn('No valid access token found in localStorage');
    }

    try {
      const response = await fetch(url, config);
      
      console.log('Booking service response status:', response.status);
      console.log('Booking service response headers:', Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        // Handle 401 Unauthorized - try to refresh token
        if (response.status === 401) {
          console.log('Token expired, attempting to refresh...');
          try {
            // Import authService dynamically to avoid circular dependency
            const { authService } = await import('./authService');
            const refreshed = await authService.refreshToken();
            
            if (refreshed) {
              console.log('Token refreshed successfully, retrying request...');
              // Get new token and retry the request
              const newToken = localStorage.getItem('accessToken');
              if (newToken) {
                config.headers = {
                  ...config.headers,
                  'Authorization': `Bearer ${newToken}`,
                };
                const retryResponse = await fetch(url, config);
                
                if (retryResponse.ok) {
                  if (retryResponse.status === 204) {
                    return null as any;
                  }
                  return retryResponse.json();
                }
              }
            }
          } catch (refreshError) {
            console.error('Token refresh failed:', refreshError);
            // Clear invalid tokens
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('user');
          }
        }
        
        let errorMessage = `HTTP error! status: ${response.status}`;
        
        // Log detailed error information
        console.error('Booking service error - Status:', response.status);
        console.error('Booking service error - URL:', url);
        console.error('Booking service error - Headers sent:', config.headers);
        
                 try {
           const errorData = await response.json();
           console.error('Booking service error - Response data:', errorData);
           
           if (errorData.message) {
             errorMessage = errorData.message;
           } else if (errorData.details) {
             errorMessage = errorData.details;
           } else if (errorData.error) {
             errorMessage = errorData.error;
           } else if (errorData.errors) {
             errorMessage = Object.values(errorData.errors).flat().join(', ');
           } else if (typeof errorData === 'string') {
             errorMessage = errorData;
           }
         } catch (jsonError) {
           console.error('Booking service error - Could not parse JSON response');
           errorMessage = `${response.status}: ${response.statusText}`;
         }
        
        // Add specific handling for common error codes
        if (response.status === 403) {
          errorMessage = `Access denied (403): You don't have permission to access this resource. This could be due to:
          1. Your user role doesn't have access to this endpoint
          2. The resource belongs to another user
          3. Your account needs additional permissions
          Please contact support if you believe this is an error.`;
        } else if (response.status === 401) {
          errorMessage = `Unauthorized (401): Your session has expired. Please log in again.`;
        }
        
        throw new Error(errorMessage);
      }

      // Handle 204 No Content responses
      if (response.status === 204) {
        return null as any;
      }

      return response.json();
    } catch (error) {
      console.error('Request failed:', error);
      throw error;
    }
  }

  // Create a new booking
  async createBooking(bookingData: CreateBookingRequest): Promise<Booking> {
    return this.request<Booking>('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    });
  }

  // Get all bookings for a user
  async getUserBookings(): Promise<Booking[]> {
    return this.request<Booking[]>('/bookings/user');
  }

  // Get all bookings for an auditorium owner
  async getOwnerBookings(): Promise<Booking[]> {
    return this.request<Booking[]>('/bookings/owner');
  }

  // Get a specific booking by ID
  async getBookingById(id: string): Promise<Booking> {
    return this.request<Booking>(`/bookings/${id}`);
  }

  // Update booking status (approve/reject) - for owners only
  async updateBookingStatus(id: string, status: 'approved' | 'rejected'): Promise<any> {
    return this.request<any>(`/bookings/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  // Cancel a booking - for users only
  async cancelBooking(id: string): Promise<void> {
    return this.request<void>(`/bookings/${id}/cancel`, {
      method: 'PUT',
    });
  }

  // Get auditorium availability for a specific date
  async getAuditoriumAvailability(auditoriumId: string, date: string): Promise<any> {
    return this.request<any>(`/auditoriums/${auditoriumId}/availability?date=${date}`);
  }

  // Get blocked dates for an auditorium
  async getAuditoriumBlockedDates(auditoriumId: string): Promise<string[]> {
    return this.request<string[]>(`/auditoriums/${auditoriumId}/blocked-dates`);
  }
}

export const bookingService = new BookingService();
