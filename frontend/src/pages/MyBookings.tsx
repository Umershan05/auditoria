import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { bookingService } from '../services/bookingService';
import { Booking } from '../types';
import { ConfirmationModal } from '../components/Booking/ConfirmationModal';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  DollarSign, 
  AlertCircle,
  CheckCircle,
  XCircle,
  Loader2,
  ArrowLeft
} from 'lucide-react';

export const MyBookings: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmationModal, setConfirmationModal] = useState<{
    isOpen: boolean;
    bookingId: string | null;
  }>({
    isOpen: false,
    bookingId: null
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    fetchBookings();
  }, [user, navigate]);

  const fetchBookings = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Debug authentication state
      const token = localStorage.getItem('accessToken');
      const storedUser = localStorage.getItem('user');
      console.log('Auth debug - Token exists:', !!token);
      console.log('Auth debug - Stored user:', storedUser);
      console.log('Auth debug - Current user context:', user);
      
      if (!token) {
        setError('No authentication token found. Please log in again.');
        return;
      }
      
      const userBookings = await bookingService.getUserBookings();
      console.log('Fetched bookings:', userBookings);
      console.log('Booking statuses:', userBookings.map(b => ({ id: b.id, status: b.status, statusType: typeof b.status })));
      setBookings(userBookings);
    } catch (err: any) {
      console.error('Error fetching bookings:', err);
      
      // Handle specific error cases
      if (err.message?.includes('403')) {
        setError('Access denied. You may not have permission to view bookings or your session has expired. Please try logging in again.');
      } else if (err.message?.includes('401')) {
        setError('Authentication failed. Please log in again.');
      } else {
        setError(err.message || 'Failed to load bookings');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelBooking = (bookingId: string) => {
    setConfirmationModal({
      isOpen: true,
      bookingId
    });
  };

  const confirmCancelBooking = async () => {
    if (!confirmationModal.bookingId) return;
    
    try {
      await bookingService.cancelBooking(confirmationModal.bookingId);
      // Refresh bookings after cancellation
      fetchBookings();
      
      // Close confirmation modal
      setConfirmationModal({
        isOpen: false,
        bookingId: null
      });
    } catch (err: any) {
      console.error('Error cancelling booking:', err);
      alert(err.message || 'Failed to cancel booking');
    }
  };

  const getStatusBadge = (status: string) => {
    // Normalize status to lowercase for comparison
    const normalizedStatus = status.toLowerCase();
    
    // Debug logging to see what status values we're receiving
    console.log('Status badge - Original status:', status, 'Normalized:', normalizedStatus);
    
    const statusConfig = {
      pending: { 
        color: 'bg-yellow-100 text-yellow-800 border-yellow-200', 
        icon: AlertCircle,
        bgColor: 'bg-yellow-100',
        textColor: 'text-yellow-800',
        borderColor: 'border-yellow-200'
      },
      approved: { 
        color: 'bg-green-100 text-green-800 border-green-200', 
        icon: CheckCircle,
        bgColor: 'bg-green-100',
        textColor: 'text-green-800',
        borderColor: 'border-green-200'
      },
      rejected: { 
        color: 'bg-red-100 text-red-800 border-red-200', 
        icon: XCircle,
        bgColor: 'bg-red-100',
        textColor: 'text-red-800',
        borderColor: 'border-red-200'
      },
      cancelled: { 
        color: 'bg-gray-100 text-gray-800 border-gray-200', 
        icon: XCircle,
        bgColor: 'bg-gray-100',
        textColor: 'text-gray-800',
        borderColor: 'border-gray-200'
      }
    };

    const config = statusConfig[normalizedStatus as keyof typeof statusConfig] || statusConfig.pending;
    console.log('Status badge - Selected config:', config);
    
    const Icon = config.icon;

    // Create inline styles as fallback
    const getInlineStyles = () => {
      switch (normalizedStatus) {
        case 'approved':
          return { backgroundColor: '#dcfce7', color: '#166534', borderColor: '#bbf7d0' };
        case 'rejected':
          return { backgroundColor: '#fef2f2', color: '#991b1b', borderColor: '#fecaca' };
        case 'pending':
          return { backgroundColor: '#fefce8', color: '#92400e', borderColor: '#fef3c7' };
        case 'cancelled':
          return { backgroundColor: '#f9fafb', color: '#374151', borderColor: '#e5e7eb' };
        default:
          return { backgroundColor: '#fefce8', color: '#92400e', borderColor: '#fef3c7' };
      }
    };

    return (
      <span 
        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${config.bgColor} ${config.textColor} ${config.borderColor}`}
        style={getInlineStyles()}
      >
        <Icon className={`h-4 w-4 mr-1 ${config.textColor}`} />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString: string) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50">
      {/* Header */}
      <div className="bg-white shadow-lg border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate(-1)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="h-5 w-5 text-gray-600" />
              </button>
              <h1 className="text-2xl font-bold text-gray-900">My Bookings</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-12 w-12 text-blue-600 animate-spin mb-4" />
            <p className="text-lg text-gray-600">Loading your bookings...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <div className="flex items-start">
              <AlertCircle className="h-5 w-5 text-red-600 mr-2 mt-0.5" />
              <div className="flex-1">
                <p className="text-red-700 font-medium mb-2">Unable to Load Bookings</p>
                <p className="text-red-600 text-sm mb-3">{error}</p>
                
                {/* Action buttons for common errors */}
                {error.includes('403') && (
                  <div className="flex space-x-2">
                    <button
                      onClick={() => navigate('/')}
                      className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors"
                    >
                      Go to Home
                    </button>
                    <button
                      onClick={() => window.location.reload()}
                      className="px-4 py-2 bg-gray-600 text-white text-sm rounded-lg hover:bg-gray-700 transition-colors"
                    >
                      Refresh Page
                    </button>
                  </div>
                )}
                
                {error.includes('401') && (
                  <div className="flex space-x-2">
                    <button
                      onClick={() => navigate('/login')}
                      className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors"
                    >
                      Log In Again
                    </button>
                    <button
                      onClick={() => window.location.reload()}
                      className="px-4 py-2 bg-gray-600 text-white text-sm rounded-lg hover:bg-gray-700 transition-colors"
                    >
                      Refresh Page
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* No Bookings */}
        {!isLoading && !error && bookings.length === 0 && (
          <div className="text-center py-12">
            <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings yet</h3>
            <p className="text-gray-600 mb-6">You haven't made any bookings yet. Start by exploring available auditoriums.</p>
            <button
              onClick={() => navigate('/')}
              className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors"
            >
              Browse Auditoriums
            </button>
          </div>
        )}

        {/* Bookings List */}
        {!isLoading && !error && bookings.length > 0 && (
          <div className="space-y-6">
            {bookings.map((booking) => (
              <div key={booking.id} className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
                {/* Booking Header */}
                <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {booking.auditoriumName || `Auditorium ${booking.auditoriumId}`}
                      </h3>
                      {getStatusBadge(booking.status)}
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-blue-600">₹{booking.totalPrice}</p>
                      <p className="text-sm text-gray-500">Total Amount</p>
                    </div>
                  </div>
                </div>

                {/* Booking Details */}
                <div className="px-6 py-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Event Date</p>
                        <p className="text-sm text-gray-600">{formatDate(booking.eventDate)}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Clock className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Time</p>
                        <p className="text-sm text-gray-600">
                          {formatTime(booking.startTime)} - {formatTime(booking.endTime)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Users className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Guests</p>
                        <p className="text-sm text-gray-600">{booking.expectedGuestCount}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <DollarSign className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Event Type</p>
                        <p className="text-sm text-gray-600 capitalize">{booking.eventType}</p>
                      </div>
                    </div>
                  </div>

                  {booking.specialRequests && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-sm font-medium text-gray-900 mb-1">Special Requests:</p>
                      <p className="text-sm text-gray-600">{booking.specialRequests}</p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-4 pt-4 border-t border-gray-200 flex justify-end space-x-3">
                    {booking.status === 'pending' && (
                      <button
                        onClick={() => handleCancelBooking(booking.id)}
                        className="px-4 py-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-colors"
                      >
                        Cancel Booking
                      </button>
                    )}
                    {booking.status === 'approved' && (
                      <span className="px-4 py-2 bg-green-100 text-green-800 rounded-lg text-sm">
                        ✓ Confirmed
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmationModal.isOpen}
        onClose={() => setConfirmationModal({
          isOpen: false,
          bookingId: null
        })}
        onConfirm={confirmCancelBooking}
        title="Cancel Booking"
        message="Are you sure you want to cancel this booking? This action cannot be undone."
        confirmText="Cancel Booking"
        type="danger"
      />
    </div>
  );
};
