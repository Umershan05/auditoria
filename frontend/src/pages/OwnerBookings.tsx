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
  ArrowLeft,
  User,
  Phone,
  Mail
} from 'lucide-react';

export const OwnerBookings: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [confirmationModal, setConfirmationModal] = useState<{
    isOpen: boolean;
    action: 'approve' | 'reject' | null;
    bookingId: string | null;
    message: string;
  }>({
    isOpen: false,
    action: null,
    bookingId: null,
    message: ''
  });

  useEffect(() => {
    if (!user || user.role !== 1) {
      navigate('/dashboard');
      return;
    }

    fetchBookings();
  }, [user, navigate]);

  const fetchBookings = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const ownerBookings = await bookingService.getOwnerBookings();
      console.log('Debug - Raw bookings from API:', ownerBookings);
      console.log('Debug - First booking status:', ownerBookings[0]?.status);
      setBookings(ownerBookings);
    } catch (err: any) {
      console.error('Error fetching bookings:', err);
      setError(err.message || 'Failed to load bookings');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusUpdate = async (bookingId: string, status: 'approved' | 'rejected') => {
    const action = status === 'approved' ? 'approve' : 'reject';
    const message = status === 'approved' 
      ? 'Are you sure you want to approve this booking request?'
      : 'Are you sure you want to reject this booking request?';
    
    setConfirmationModal({
      isOpen: true,
      action,
      bookingId,
      message
    });
  };

  const confirmStatusUpdate = async () => {
    if (!confirmationModal.bookingId || !confirmationModal.action) return;
    
    try {
      const status = confirmationModal.action === 'approve' ? 'approved' : 'rejected';
      await bookingService.updateBookingStatus(confirmationModal.bookingId, status);
      
      // Refresh bookings after status update
      fetchBookings();
      
      // Close confirmation modal
      setConfirmationModal({
        isOpen: false,
        action: null,
        bookingId: null,
        message: ''
      });
    } catch (err: any) {
      console.error('Error updating booking status:', err);
      alert(err.message || 'Failed to update booking status');
    }
  };

  const getStatusBadge = (status: string) => {
    // Normalize status to lowercase for comparison
    const normalizedStatus = status.toLowerCase();
    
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

  const filteredBookings = filterStatus === 'all' 
    ? bookings 
    : bookings.filter(booking => booking.status.toLowerCase() === filterStatus);

  const getStatusCounts = () => {
    console.log('Debug - All bookings statuses:', bookings.map(b => ({ id: b.id, status: b.status })));
    const counts = {
      all: bookings.length,
      pending: bookings.filter(b => b.status.toLowerCase() === 'pending').length,
      approved: bookings.filter(b => b.status.toLowerCase() === 'approved').length,
      rejected: bookings.filter(b => b.status.toLowerCase() === 'rejected').length,
      cancelled: bookings.filter(b => b.status.toLowerCase() === 'cancelled').length
    };
    console.log('Debug - Status counts:', counts);
    return counts;
  };

  if (!user || user.role !== 1) {
    return null;
  }

  const statusCounts = getStatusCounts();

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
              <h1 className="text-2xl font-bold text-gray-900">Manage Bookings</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Status Filter Tabs */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 mb-8">
          <div className="flex flex-wrap gap-2">
            {Object.entries(statusCounts).map(([status, count]) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filterStatus === status
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)} ({count})
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-12 w-12 text-blue-600 animate-spin mb-4" />
            <p className="text-lg text-gray-600">Loading bookings...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* No Bookings */}
        {!isLoading && !error && filteredBookings.length === 0 && (
          <div className="text-center py-12">
            <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {filterStatus === 'all' ? 'No bookings yet' : `No ${filterStatus} bookings`}
            </h3>
            <p className="text-gray-600">
              {filterStatus === 'all' 
                ? "You haven't received any booking requests yet." 
                : `You don't have any ${filterStatus} bookings at the moment.`
              }
            </p>
          </div>
        )}

        {/* Bookings List */}
        {!isLoading && !error && filteredBookings.length > 0 && (
          <div className="space-y-6">
            {filteredBookings.map((booking) => (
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

                {/* User Info */}
                <div className="px-6 py-4 border-b border-gray-200 bg-blue-50">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4 text-blue-600" />
                      <span className="text-sm font-medium text-blue-900">
                        {booking.userName || `User ${booking.userId}`}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Mail className="h-4 w-4 text-blue-600" />
                      <span className="text-sm text-blue-700">Contact user for details</span>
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
                    {booking.status.toLowerCase() === 'pending' && (
                      <>
                        <button
                          onClick={() => handleStatusUpdate(booking.id, 'rejected')}
                          className="px-4 py-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-colors"
                        >
                          Reject
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(booking.id, 'approved')}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                          Approve
                        </button>
                      </>
                    )}
                    {booking.status.toLowerCase() === 'approved' && (
                      <span className="px-4 py-2 bg-green-100 text-green-800 rounded-lg text-sm">
                        ✓ Approved
                      </span>
                    )}
                    {booking.status.toLowerCase() === 'rejected' && (
                      <span className="px-4 py-2 bg-red-100 text-red-800 rounded-lg text-sm">
                        ✗ Rejected
                      </span>
                    )}
                    {booking.status.toLowerCase() === 'cancelled' && (
                      <span className="px-4 py-2 bg-gray-100 text-gray-800 rounded-lg text-sm">
                        Cancelled by User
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
          action: null,
          bookingId: null,
          message: ''
        })}
        onConfirm={confirmStatusUpdate}
        title={`${confirmationModal.action === 'approve' ? 'Approve' : 'Reject'} Booking`}
        message={confirmationModal.message}
        confirmText={confirmationModal.action === 'approve' ? 'Approve' : 'Reject'}
        type={confirmationModal.action === 'approve' ? 'success' : 'danger'}
      />
    </div>
  );
};
