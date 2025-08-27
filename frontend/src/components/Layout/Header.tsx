import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, User, LogOut, Calendar } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface HeaderProps {
  onLocationClick?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onLocationClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    // Small delay to ensure logout process completes
    setTimeout(() => {
      navigate('/');
    }, 100);
  };



  return (
    <header className="bg-gradient-to-r from-gray-900 via-blue-900 to-gray-900 shadow-lg border-b border-blue-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <Link to="/" className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
              <MapPin className="h-8 w-8 text-blue-400" />
              <h1 className="text-xl font-bold text-white">Auditoria</h1>
            </Link>
          </div>
          
          <div className="flex items-center space-x-4">
            <button
              onClick={onLocationClick}
              className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-blue-800/50 hover:bg-blue-700/70 transition-all duration-200 border border-blue-600/30"
            >
              <MapPin className="h-4 w-4 text-blue-300" />
              <span className="text-sm text-blue-200">Location</span>
            </button>
            
            {user ? (
              <div className="flex items-center space-x-3">
                <Link
                  to="/dashboard"
                  className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  <Calendar className="h-4 w-4 text-white" />
                  <span className="text-sm text-white font-medium">Dashboard</span>
                </Link>
                
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4 text-blue-300" />
                                     <span className="text-sm text-blue-200">{user.username}</span>
                                     <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-800/50 text-blue-200 border border-blue-600/30">
                     <User className="h-4 w-4 text-blue-200" />
                     <span className="ml-1">{user.role === 1 || user.role === 'Owner' ? 'Owner' : 'User'}</span>
                   </span>
                </div>
                
                <button
                  onClick={handleLogout}
                  className="p-2 text-blue-300 hover:text-white hover:bg-blue-800/50 rounded-lg transition-all duration-200 border border-transparent hover:border-blue-600/30"
                  title="Logout"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="text-blue-200 hover:text-white px-3 py-2 rounded-lg hover:bg-blue-800/50 transition-all duration-200 border border-transparent hover:border-blue-600/30"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};