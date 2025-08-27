import { BlockedDate } from '../types';

const API_BASE_URL = 'http://localhost:5013/api';

export interface CreateBlockedDateRequest {
  date: string;
  // reason?: string; // Temporarily commented out until backend is updated
}

export interface UpdateBlockedDateRequest {
  date: string;
  // reason?: string; // Temporarily commented out until backend is updated
}

class BlockedDateService {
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
    
    // Add auth token if available
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers = {
        ...config.headers,
        'Authorization': `Bearer ${token}`,
      };
    }

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
          const errorData = await response.json();
          if (errorData.message) {
            errorMessage = errorData.message;
          } else if (errorData.error) {
            errorMessage = errorData.error;
          }
        } catch {
          errorMessage = `${response.status}: ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }

      if (response.status === 204) {
        return null as any;
      }

      return response.json();
    } catch (error) {
      console.error('Request failed:', error);
      throw error;
    }
  }

  // Get all blocked dates for an auditorium
  async getBlockedDatesByAuditorium(auditoriumId: string): Promise<BlockedDate[]> {
    return this.request<BlockedDate[]>(`/blockeddate/auditorium/${auditoriumId}`);
  }

  // Create a new blocked date
  async createBlockedDate(auditoriumId: string, data: CreateBlockedDateRequest): Promise<BlockedDate> {
    console.log('Debug - Service sending data:', { auditoriumId, data, jsonBody: JSON.stringify(data) });
    return this.request<BlockedDate>(`/blockeddate/auditorium/${auditoriumId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Update an existing blocked date
  async updateBlockedDate(blockedDateId: number, data: UpdateBlockedDateRequest): Promise<BlockedDate> {
    return this.request<BlockedDate>(`/blockeddate/${blockedDateId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Delete a blocked date
  async deleteBlockedDate(blockedDateId: number): Promise<void> {
    await this.request<void>(`/blockeddate/${blockedDateId}`, {
      method: 'DELETE',
    });
  }

  // Check if a specific date is available
  async checkDateAvailability(auditoriumId: string, date: string): Promise<boolean> {
    return this.request<boolean>(`/blockeddate/auditorium/${auditoriumId}/check/${date}`);
  }

  // Get blocked dates in a date range
  async getBlockedDatesInRange(auditoriumId: string, startDate: string, endDate: string): Promise<string[]> {
    const params = new URLSearchParams({
      startDate,
      endDate,
    });
    return this.request<string[]>(`/blockeddate/auditorium/${auditoriumId}/range?${params.toString()}`);
  }
}

export const blockedDateService = new BlockedDateService();
