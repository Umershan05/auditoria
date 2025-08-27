import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, LoginRequest, RegisterRequest } from '../types';
import { authService } from '../services/authService';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string, role: number) => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored auth tokens and validate
    const initializeAuth = async () => {
      try {
        const storedUser = authService.getStoredUser();
        const { accessToken, refreshToken } = authService.getStoredTokens();
        
        if (storedUser && accessToken && refreshToken) {
          // Try to refresh token to validate it
          const refreshed = await authService.refreshToken();
          if (refreshed) {
            const currentUser = authService.getStoredUser();
            setUser(currentUser);
          } else {
            // Token refresh failed, clear storage
            await authService.logout();
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        await authService.logout();
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (usernameOrEmail: string, password: string) => {
    setIsLoading(true);
    try {
      const credentials: LoginRequest = { usernameOrEmail, password };
      const response = await authService.login(credentials);
      
      // Store tokens and user data
      localStorage.setItem('accessToken', response.accessToken);
      localStorage.setItem('refreshToken', response.refreshToken);
      
      // Construct user object from flat response and handle role conversion
      const userData: User = {
        id: response.id, // Store the UUID from backend
        username: response.username,
        email: response.email,
        role: response.role === 'Owner' || response.role === 1 ? 1 : 0
      };
      localStorage.setItem('user', JSON.stringify(userData));
      
      setUser(userData);
    } catch (error) {
      console.error('AuthContext: Login error:', error);
      throw new Error('Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (username: string, email: string, password: string, role: number) => {
    setIsLoading(true);
    try {
      // Ensure role is a number
      const roleNumber = Number(role);
      console.log('Registering with role:', roleNumber, typeof roleNumber);
      
      const userData: RegisterRequest = { 
        username, 
        email, 
        password, 
        role: roleNumber 
      };
      console.log('Sending registration data:', userData);
      
      const response = await authService.register(userData);
      
      // Store tokens and user data
      localStorage.setItem('accessToken', response.accessToken);
      localStorage.setItem('refreshToken', response.refreshToken);
      
      // Construct user object from flat response and handle role conversion
      const userDataFromResponse: User = {
        id: response.id, // Store the UUID from backend
        username: response.username,
        email: response.email,
        role: response.role === 'Owner' ? 1 : 0
      };
      localStorage.setItem('user', JSON.stringify(userDataFromResponse));
      
      setUser(userDataFromResponse);
    } catch (error) {
      console.error('Registration error:', error);
      throw new Error('Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Always clear local state regardless of API call success
      setUser(null);
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};