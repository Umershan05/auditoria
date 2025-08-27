import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { User as UserIcon, Calendar, MapPin, Settings, LogOut, PlusCircle, Building, List } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'auditoriums' | 'bookings' | 'settings'>('overview');
  
  if (!user) {
    return null;
  }
  
  // Handle both string and number roles
  const isOwner = user.role === 1 || user.role === '1' || user.role === 'Owner';
  
  // Debug user role
  console.log('Dashboard - User data:', user);
  console.log('Dashboard - User role:', user.role);
  console.log('Dashboard - Is owner?', isOwner);

  const handleLogout = async () => {
    await logout();
    // Small delay to ensure logout process completes
    setTimeout(() => {
      navigate('/');
    }, 100);
  };
  
  const navigateToAddAuditorium = () => {
    navigate('/auditoriums/add');
  };
  
  const navigateToMyAuditoriums = () => {
    navigate('/auditoriums/my');
  };
  
  const navigateToBrowseAuditoriums = () => {
    navigate('/auditoriums');
  };
  
  const navigateToMyBookings = () => {
    navigate('/bookings');
  };
  
  const navigateToOwnerBookings = () => {
    navigate('/owner-bookings');
  };
  
  const navigateToBlockedDates = () => {
    navigate('/blocked-dates');
  };



  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50">
      {/* Header */}
      <div className="bg-white shadow-lg border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* User Profile Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-blue-100 p-8 mb-8">
          <div className="flex items-center space-x-6">
            <div className="flex-shrink-0">
                             <div className="h-20 w-20 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center shadow-lg">
                 <span className="text-3xl font-bold text-blue-600">
                   {user.username.charAt(0).toUpperCase()}
                 </span>
               </div>
             </div>
             <div className="flex-1 min-w-0">
               <h2 className="text-2xl font-semibold text-gray-900 mb-2">{user.username}</h2>
               <p className="text-lg text-gray-500 mb-3">{user.email}</p>
                             <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 border border-blue-200">
                <span>{isOwner ? 'Auditorium Owner' : 'User'}</span>
              </div>
            </div>
          </div>
          <p className="mt-6 text-lg text-gray-600 bg-blue-50 p-4 rounded-xl border border-blue-100">
            {isOwner 
              ? 'Welcome to your owner dashboard! You can manage your own auditoriums, track bookings, and browse other venues. Use "My Auditoriums" to manage your venues and "Browse Venues" to see all available auditoriums.'
              : 'Welcome to your dashboard! You can browse venues, make bookings, and manage your reservations.'
            }
          </p>
        </div>

        {/* Owner-specific Actions - Shown First for Owners */}
        {isOwner && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Auditorium Management</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div 
                onClick={navigateToAddAuditorium}
                className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all duration-200 cursor-pointer transform hover:-translate-y-1"
              >
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="h-12 w-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <PlusCircle className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-semibold text-white">Add Auditorium</h3>
                    <p className="text-sm text-white/80">Create a new venue listing</p>
                  </div>
                </div>
              </div>

              <div 
                onClick={navigateToMyAuditoriums}
                className="bg-white rounded-2xl shadow-lg border-2 border-blue-200 p-6 hover:shadow-xl transition-all duration-200 cursor-pointer transform hover:-translate-y-1"
              >
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="h-12 w-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl flex items-center justify-center">
                      <Building className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-semibold text-gray-900">My Auditoriums</h3>
                    <p className="text-sm text-gray-500">Manage your venues</p>
                    <p className="text-xs text-blue-600 mt-1">Click to view and manage your auditoriums</p>
                  </div>
                </div>
              </div>

              <div 
                onClick={navigateToBlockedDates}
                className="bg-white rounded-2xl shadow-lg border-2 border-orange-200 p-6 hover:shadow-xl transition-all duration-200 cursor-pointer transform hover:-translate-y-1"
              >
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="h-12 w-12 bg-gradient-to-br from-orange-100 to-orange-200 rounded-xl flex items-center justify-center">
                      <Calendar className="h-6 w-6 text-orange-600" />
                    </div>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-semibold text-gray-900">Blocked Dates</h3>
                    <p className="text-sm text-gray-500">Manage unavailable dates</p>
                    <p className="text-xs text-orange-600 mt-1">Click to manage blocked dates for your venues</p>
                  </div>
                </div>
              </div>

              <div 
                onClick={navigateToOwnerBookings}
                className="bg-white rounded-2xl shadow-lg border-2 border-green-200 p-6 hover:shadow-xl transition-all duration-200 cursor-pointer transform hover:-translate-y-1"
              >
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="h-12 w-12 bg-gradient-to-br from-green-100 to-green-200 rounded-xl flex items-center justify-center">
                      <List className="h-6 w-6 text-green-600" />
                    </div>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-semibold text-gray-900">Manage Bookings</h3>
                    <p className="text-sm text-gray-500">Review and approve booking requests</p>
                    <p className="text-xs text-green-600 mt-1">Click to manage incoming booking requests</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">

          {/* Common Actions for Both Roles */}
          <div 
            onClick={navigateToMyBookings}
            className="bg-white rounded-2xl shadow-lg border border-blue-100 p-6 hover:shadow-xl transition-all duration-200 cursor-pointer transform hover:-translate-y-1"
          >
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-12 w-12 bg-gradient-to-br from-green-100 to-green-200 rounded-xl flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-green-600" />
                </div>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900">My Bookings</h3>
                <p className="text-sm text-gray-500">View and manage your venue bookings</p>
              </div>
            </div>
          </div>

          <div 
            onClick={navigateToBrowseAuditoriums}
            className="bg-white rounded-2xl shadow-lg border border-blue-100 p-6 hover:shadow-xl transition-all duration-200 cursor-pointer transform hover:-translate-y-1"
          >
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-12 w-12 bg-gradient-to-br from-purple-100 to-purple-200 rounded-xl flex items-center justify-center">
                  <MapPin className="h-6 w-6 text-purple-600" />
                </div>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900">Browse Venues</h3>
                <p className="text-sm text-gray-500">Find and book new venues</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-blue-100 p-6 hover:shadow-xl transition-all duration-200 cursor-pointer transform hover:-translate-y-1">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-12 w-12 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl flex items-center justify-center">
                  <Settings className="h-6 w-6 text-gray-600" />
                </div>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900">Settings</h3>
                <p className="text-sm text-gray-500">Manage your account settings</p>
              </div>
            </div>
          </div>
        </div>


      </div>
    </div>
  );
};
