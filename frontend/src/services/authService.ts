import { AuthResponse, LoginRequest, RegisterRequest } from '../types';

const API_BASE_URL = 'http://localhost:5013/api';

class AuthService {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...options.headers,
      },
      ...options,
    };
    
    console.log('Making request to:', url);
    console.log('Request config:', config);

    // Add auth token if available
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers = {
        ...config.headers,
        'Authorization': `Bearer ${token}`,
      };
    }

    const response = await fetch(url, config);
    
    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));
    
    if (!response.ok) {
      if (response.status === 401) {
        // Token expired, try to refresh
        const refreshed = await this.refreshToken();
        if (refreshed) {
          // Retry the original request
          return this.request<T>(endpoint, options);
        }
      } else if (response.status === 500) {
        // Server error, log and provide user-friendly message
        console.error('Server error (500) - this might be a backend issue');
        throw new Error('Server error occurred. Please try again later or contact support.');
      }
      
      // Try to get error details from response
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        // Clone the response before reading it as JSON
        const responseClone = response.clone();
        const responseText = await responseClone.text();
        console.log('Error response text:', responseText);
        
        try {
          const errorData = await response.json();
          console.log('Error response parsed:', errorData);
          if (errorData.message) {
            errorMessage = errorData.message;
          } else if (errorData.error) {
            errorMessage = errorData.error;
          } else if (errorData.errors) {
            // Handle validation errors array
            errorMessage = Object.values(errorData.errors).flat().join(', ');
          } else if (typeof errorData === 'string') {
            errorMessage = errorData;
          }
        } catch (jsonError) {
          console.log('Could not parse error as JSON, using text response');
          errorMessage = responseText || `${response.status}: ${response.statusText}`;
        }
      } catch (e) {
        // If we can't parse the error response, use the status text
        errorMessage = `${response.status}: ${response.statusText}`;
      }
      
      throw new Error(errorMessage);
    }

    return response.json();
  }

  async login(credentials: LoginRequest): Promise<AuthResponse> {
    return this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    console.log('Sending registration data:', userData);
    
    // Ensure role is a number
    if (userData.role !== undefined && userData.role !== null) {
      userData.role = Number(userData.role);
    }
    
    console.log('Processed registration data:', userData);
    
    try {
      const result = await this.request<AuthResponse>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
      });
      console.log('Registration successful:', result);
      return result;
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    }
  }

  async refreshToken(): Promise<boolean> {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        return false;
      }

      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      });

      if (response.ok) {
        const data: AuthResponse = await response.json();
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        
        // Construct user object from flat response and handle role conversion
        const userData = {
          id: data.id, // Ensure ID is stored
          username: data.username,
          email: data.email,
          role: data.role === 'Owner' || data.role === 1 ? 1 : 0
        };
        localStorage.setItem('user', JSON.stringify(userData));
        return true;
      } else if (response.status === 401 || response.status === 500) {
        // Token is invalid or expired, clear storage
        console.log('Token refresh failed, clearing storage');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        return false;
      }
      return false;
    } catch (error) {
      console.error('Token refresh error:', error);
      return false;
    }
  }

  async logout(): Promise<void> {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        await fetch(`${API_BASE_URL}/auth/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ refreshToken }),
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear local storage regardless of API call success
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    }
  }

  getStoredUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  getStoredTokens() {
    return {
      accessToken: localStorage.getItem('accessToken'),
      refreshToken: localStorage.getItem('refreshToken'),
    };
  }
}

export const authService = new AuthService();

// Test backend connectivity
export const testBackendConnection = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/health`);
    console.log('Backend health check response:', response.status);
    return response.ok;
  } catch (error) {
    console.error('Backend connection test failed:', error);
    return false;
  }
};
