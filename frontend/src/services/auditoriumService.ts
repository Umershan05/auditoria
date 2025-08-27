import { Auditorium, AuditoriumRequest, AuditoriumResponse } from '../types';

const API_BASE_URL = 'http://localhost:5013/api';

class AuditoriumService {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Accept': 'application/json',
        ...options.headers,
      },
      ...options,
    };
    
    // Only set Content-Type for JSON requests, not for FormData
    if (!(options.body instanceof FormData)) {
      config.headers = {
        ...config.headers,
        'Content-Type': 'application/json',
      };
    }
    
    console.log('Making request to:', url);
    console.log('Request body type:', options.body ? options.body.constructor.name : 'undefined');
    console.log('Request headers:', config.headers);
    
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
      
      console.log('Response status:', response.status);
      
      if (!response.ok) {
        // Try to get error details from response
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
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

      // Handle 204 No Content responses (like DELETE)
      if (response.status === 204) {
        return null as any;
      }

      return response.json();
    } catch (error) {
      console.error('Request failed:', error);
      throw error;
    }
  }

  // Get all auditoriums with optional filters
  async getAllAuditoriums(filters?: {
    capacity?: number;
    location?: string;
    maxPrice?: number;
    ownerId?: string;
  }): Promise<AuditoriumResponse[]> {
    let queryParams = '';
    
    if (filters) {
      const params = new URLSearchParams();
      if (filters.capacity) params.append('capacity', filters.capacity.toString());
      if (filters.location) params.append('location', filters.location);
      if (filters.maxPrice) params.append('maxPrice', filters.maxPrice.toString());
      if (filters.ownerId) params.append('ownerId', filters.ownerId);
      queryParams = `?${params.toString()}`;
    }
    
    return this.request<AuditoriumResponse[]>(`/auditoriums${queryParams}`);
  }

  // Get auditoriums by owner ID
  async getAuditoriumsByOwner(ownerId: string): Promise<AuditoriumResponse[]> {
    return this.request<AuditoriumResponse[]>(`/auditoriums/owner/${ownerId}`);
  }

  // Get auditoriums owned by the current user
  async getMyAuditoriums(): Promise<AuditoriumResponse[]> {
    const storedUser = localStorage.getItem('user');
    
    if (!storedUser) {
      throw new Error('User not authenticated');
    }
    
    const user = JSON.parse(storedUser);
    const currentUserId = user.id;
    
    if (!currentUserId) {
      throw new Error('User ID not found');
    }
    
    // Use the backend endpoint to get auditoriums by owner
    return this.request<AuditoriumResponse[]>(`/auditoriums/owner/${currentUserId}`);
  }

  // Get a single auditorium by ID
  async getAuditoriumById(id: string): Promise<AuditoriumResponse> {
    return this.request<AuditoriumResponse>(`/auditoriums/${id}`);
  }

  // Create a new auditorium
  async createAuditorium(auditoriumData: AuditoriumRequest): Promise<AuditoriumResponse> {
    // If there are images, use FormData, otherwise use JSON
    if (auditoriumData.images && auditoriumData.images.length > 0) {
      try {
        const formData = new FormData();
        
        // Use the correct backend field names based on the curl example
        formData.append('Auditorium.Name', auditoriumData.name);
        formData.append('Auditorium.Capacity', auditoriumData.capacity.toString());
        formData.append('Auditorium.Price', auditoriumData.price.toString());
        formData.append('Auditorium.Location', auditoriumData.location);
        
        // Append each image with the correct field name
        auditoriumData.images.forEach((image, index) => {
          formData.append('Images', image);
        });
        
        console.log('Attempting to create auditorium with images using FormData');
        console.log('FormData contents:', {
          'Auditorium.Name': auditoriumData.name,
          'Auditorium.Capacity': auditoriumData.capacity,
          'Auditorium.Price': auditoriumData.price,
          'Auditorium.Location': auditoriumData.location,
          'Images': `${auditoriumData.images.length} files`
        });
        
        // Debug: Log actual FormData entries
        console.log('FormData entries:');
        for (let [key, value] of formData.entries()) {
          console.log(`${key}:`, value);
        }
        
        console.log('About to attempt FormData request...');
        
        // Try FormData first
        try {
          const result = await this.request<AuditoriumResponse>('/auditoriums', {
            method: 'POST',
            body: formData,
          });
          console.log('FormData request succeeded:', result);
          return result;
        } catch (formDataError: any) {
          console.log('=== FORM DATA ERROR CAUGHT ===');
          console.log('Error type:', typeof formDataError);
          console.log('Error message:', formDataError.message);
          console.log('Error object:', formDataError);
          
          // Check if it's a 415, 400, or 500 error (backend issues)
          if (formDataError.message && (
            formDataError.message.includes('415') || 
            formDataError.message.includes('400') || 
            formDataError.message.includes('500') ||
            formDataError.message.includes('ArgumentNullException') ||
            formDataError.message.includes('Path.Combine')
          )) {
            console.log('FormData upload failed, falling back to JSON without images');
            console.log('Error details:', formDataError);
            console.log('This suggests backend has configuration issues (missing upload path, etc.)');
            
                      // Fallback: create without images
          const { images, ...jsonData } = auditoriumData;
          console.log('Attempting JSON fallback with data:', jsonData);
          
          try {
            const fallbackResult = await this.request<AuditoriumResponse>('/auditoriums', {
              method: 'POST',
              body: JSON.stringify(jsonData),
            });
            console.log('JSON fallback succeeded:', fallbackResult);
            return fallbackResult;
          } catch (fallbackError) {
            console.log('JSON fallback also failed:', fallbackError);
            
            // If JSON also fails, try FormData without images
            console.log('Trying FormData without images as last resort...');
            try {
              const formDataWithoutImages = new FormData();
              formDataWithoutImages.append('Auditorium.Name', auditoriumData.name);
              formDataWithoutImages.append('Auditorium.Capacity', auditoriumData.capacity.toString());
              formDataWithoutImages.append('Auditorium.Price', auditoriumData.price.toString());
              formDataWithoutImages.append('Auditorium.Location', auditoriumData.location);
              
              const lastResortResult = await this.request<AuditoriumResponse>('/auditoriums', {
                method: 'POST',
                body: formDataWithoutImages,
              });
              console.log('FormData without images succeeded:', lastResortResult);
              return lastResortResult;
            } catch (lastResortError) {
              console.log('All fallback attempts failed:', lastResortError);
              throw lastResortError;
            }
          }
          } else {
            // Re-throw other errors
            console.log('Re-throwing non-400/415 error:', formDataError);
            throw formDataError;
          }
        }
      } catch (outerError: any) {
        // If FormData creation fails, fallback to JSON
        console.log('FormData creation failed, falling back to JSON:', outerError);
        const { images, ...jsonData } = auditoriumData;
        return this.request<AuditoriumResponse>('/auditoriums', {
          method: 'POST',
          body: JSON.stringify(jsonData),
        });
      }
    } else {
      // No images, use JSON
      const { images, ...jsonData } = auditoriumData;
      return this.request<AuditoriumResponse>('/auditoriums', {
        method: 'POST',
        body: JSON.stringify(jsonData),
      });
    }
  }

  // Update an existing auditorium
  async updateAuditorium(id: string, auditoriumData: AuditoriumRequest): Promise<AuditoriumResponse> {
    // If there are images, use FormData, otherwise use JSON
    if (auditoriumData.images && auditoriumData.images.length > 0) {
      try {
        const formData = new FormData();
        
        // Use the correct backend field names based on the curl example
        formData.append('Auditorium.Name', auditoriumData.name);
        formData.append('Auditorium.Capacity', auditoriumData.capacity.toString());
        formData.append('Auditorium.Price', auditoriumData.price.toString());
        formData.append('Auditorium.Location', auditoriumData.location);
        
        // Append each image with the correct field name
        auditoriumData.images.forEach((image, index) => {
          formData.append('Images', image);
        });
        
        console.log('Attempting to update auditorium with images using FormData');
        console.log('FormData contents:', {
          'Auditorium.Name': auditoriumData.name,
          'Auditorium.Capacity': auditoriumData.capacity,
          'Auditorium.Price': auditoriumData.price,
          'Auditorium.Location': auditoriumData.location,
          'Images': `${auditoriumData.images.length} files`
        });
        
        // Debug: Log actual FormData entries
        console.log('FormData entries:');
        for (let [key, value] of formData.entries()) {
          console.log(`${key}:`, value);
        }
        
        console.log('About to attempt FormData update request...');
        
        // Try FormData first
        try {
          const result = await this.request<AuditoriumResponse>(`/auditoriums/${id}`, {
            method: 'PUT',
            body: formData,
          });
          console.log('FormData update request succeeded:', result);
          return result;
        } catch (formDataError: any) {
          console.log('=== FORM DATA UPDATE ERROR CAUGHT ===');
          console.log('Error type:', typeof formDataError);
          console.log('Error message:', formDataError.message);
          console.log('Error object:', formDataError);
          
          // Check if it's a 415, 400, or 500 error (backend issues)
          if (formDataError.message && (
            formDataError.message.includes('415') || 
            formDataError.message.includes('400') || 
            formDataError.message.includes('500') ||
            formDataError.message.includes('ArgumentNullException') ||
            formDataError.message.includes('Path.Combine')
          )) {
            console.log('FormData update failed, falling back to JSON without images');
            console.log('Error details:', formDataError);
            console.log('This suggests backend has configuration issues (missing upload path, etc.)');
            
            // Fallback: update without images
            const { images, ...jsonData } = auditoriumData;
            console.log('Attempting JSON fallback with data:', jsonData);
            
            try {
              const fallbackResult = await this.request<AuditoriumResponse>(`/auditoriums/${id}`, {
                method: 'PUT',
                body: JSON.stringify(jsonData),
              });
              console.log('JSON fallback succeeded:', fallbackResult);
              return fallbackResult;
            } catch (fallbackError) {
              console.log('JSON fallback also failed:', fallbackError);
              
              // If JSON also fails, try FormData without images
              console.log('Trying FormData without images as last resort...');
              try {
                const formDataWithoutImages = new FormData();
                formDataWithoutImages.append('Auditorium.Name', auditoriumData.name);
                formDataWithoutImages.append('Auditorium.Capacity', auditoriumData.capacity.toString());
                formDataWithoutImages.append('Auditorium.Price', auditoriumData.price.toString());
                formDataWithoutImages.append('Auditorium.Location', auditoriumData.location);
                
                const lastResortResult = await this.request<AuditoriumResponse>(`/auditoriums/${id}`, {
                  method: 'PUT',
                  body: formDataWithoutImages,
                });
                console.log('FormData without images succeeded:', lastResortResult);
                return lastResortResult;
              } catch (lastResortError) {
                console.log('All fallback attempts failed:', lastResortError);
                throw lastResortError;
              }
            }
          } else {
            // Re-throw other errors
            console.log('Re-throwing non-400/415 error:', formDataError);
            throw formDataError;
          }
        }
      } catch (outerError: any) {
        // If FormData creation fails, fallback to JSON
        console.log('FormData creation failed, falling back to JSON:', outerError);
        const { images, ...jsonData } = auditoriumData;
        return this.request<AuditoriumResponse>(`/auditoriums/${id}`, {
          method: 'PUT',
          body: JSON.stringify(jsonData),
        });
      }
    } else {
      // No images, use JSON
      const { images, ...jsonData } = auditoriumData;
      return this.request<AuditoriumResponse>(`/auditoriums/${id}`, {
        method: 'PUT',
        body: JSON.stringify(jsonData),
      });
    }
  }

  // Delete an auditorium
  async deleteAuditorium(id: string): Promise<void> {
    await this.request<void>(`/auditoriums/${id}`, {
      method: 'DELETE',
    });
  }

  // Get availability for an auditorium
  async getAuditoriumAvailability(id: string, startDate?: string, endDate?: string): Promise<any> {
    let queryParams = '';
    if (startDate && endDate) {
      queryParams = `?startDate=${startDate}&endDate=${endDate}`;
    }
    return this.request<any>(`/auditoriums/${id}/availability${queryParams}`);
  }

  // Upload images for an auditorium
  async uploadAuditoriumImages(id: string, images: FileList): Promise<string[]> {
    const formData = new FormData();
    Array.from(images).forEach((file) => {
      formData.append('images', file);
    });

    const response = await fetch(`${API_BASE_URL}/auditoriums/${id}/images`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Failed to upload images: ${response.status}`);
    }

    return response.json();
  }

  // Get images for an auditorium
  async getAuditoriumImages(id: string): Promise<string[]> {
    return this.request<string[]>(`/auditoriums/${id}/images`);
  }
}

export const auditoriumService = new AuditoriumService();

