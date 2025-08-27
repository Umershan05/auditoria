import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Calendar, Clock, Users, DollarSign, MapPin, Loader2, CheckCircle } from 'lucide-react';
import { AuditoriumResponse, CreateBookingRequest } from '../../types';
import { bookingService } from '../../services/bookingService';

interface BookingModalProps {
  auditorium: AuditoriumResponse;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  auditorium,
  isOpen,
  onClose,
  onSuccess
}) => {
  const navigate = useNavigate();
  const [bookingData, setBookingData] = useState({
    date: '',
    startTime: '',
    endTime: '',
    eventType: '',
    guestCount: '',
    specialRequests: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const calculateTotal = () => {
    if (!bookingData.startTime || !bookingData.endTime) return 0;
    
    const start = new Date(`2000-01-01T${bookingData.startTime}`);
    const end = new Date(`2000-01-01T${bookingData.endTime}`);
    const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    
    return Math.max(0, hours * auditorium.price);
  };

  const resetForm = () => {
    setBookingData({
      date: '',
      startTime: '',
      endTime: '',
      eventType: '',
      guestCount: '',
      specialRequests: ''
    });
    setError(null);
    setIsSuccess(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      // Validate date is not in the past
      const selectedDate = new Date(bookingData.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (selectedDate < today) {
        setError('Event date cannot be in the past');
        setIsSubmitting(false);
        return;
      }

      // Validate time range
      if (bookingData.startTime >= bookingData.endTime) {
        setError('End time must be after start time');
        setIsSubmitting(false);
        return;
      }

      // Check if the selected date is blocked
      if (auditorium.blockedDates && auditorium.blockedDates.length > 0) {
        const selectedDateStr = bookingData.date;
        const isBlocked = auditorium.blockedDates.some(blocked => 
          blocked.date === selectedDateStr
        );
        
        if (isBlocked) {
          const blockedDate = auditorium.blockedDates.find(blocked => 
            blocked.date === selectedDateStr
          );
          setError(`Cannot book on ${selectedDateStr} - This date is blocked by the owner. Reason: ${blockedDate?.reason || 'No reason provided'}`);
          setIsSubmitting(false);
          return;
        }
      }

      const createBookingData: CreateBookingRequest = {
        auditoriumId: parseInt(auditorium.id),
        eventDate: `${bookingData.date}T00:00:00.000Z`, // Convert to ISO string
        eventType: bookingData.eventType,
        startTime: bookingData.startTime,
        endTime: bookingData.endTime,
        expectedGuestCount: parseInt(bookingData.guestCount),
        specialRequests: bookingData.specialRequests || undefined
      };

      await bookingService.createBooking(createBookingData);
      
      // Show success state
      setIsSuccess(true);
      
      // Close modal and navigate to bookings page after showing success message
      setTimeout(() => {
        resetForm();
        onClose();
        // Navigate to my bookings page using React Router (no page refresh)
        navigate('/bookings');
      }, 2000);
    } catch (err: any) {
      console.error('Error creating booking:', err);
      
      // Handle different error response formats
      let errorMessage = 'Failed to create booking. Please try again.';
      
      if (err.message) {
        // Check if it's a validation error from backend
        if (err.message.includes('Cannot book on') || err.message.includes('Time conflict detected')) {
          errorMessage = err.message;
        } else if (err.message.includes('Input string was not in a correct format')) {
          errorMessage = 'The selected date is already booked or has existing conflicts. Please choose a different date.';
        } else if (err.message.includes('500: Internal Server Error')) {
          // Try to extract error details from response
          errorMessage = 'Server error occurred. Please check your booking details and try again.';
        } else {
          errorMessage = err.message;
        }
      }
      
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-700">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-700">
          <h2 className="text-2xl font-bold text-white">Book {auditorium.name}</h2>
          <button
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors text-gray-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Auditorium Info */}
        <div className="p-6 border-b border-gray-700 bg-gray-900">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-gray-700 rounded-lg flex items-center justify-center">
              <Calendar className="h-8 w-8 text-gray-500" />
            </div>
            <div>
              <h3 className="font-semibold text-white">{auditorium.name}</h3>
              <div className="flex items-center text-gray-400 text-sm">
                <MapPin className="h-4 w-4 mr-1" />
                {auditorium.location}
              </div>
              <div className="flex items-center space-x-4 mt-1 text-sm text-gray-400">
                <div className="flex items-center">
                  <Users className="h-4 w-4 mr-1" />
                  Up to {auditorium.capacity} guests
                </div>
                <div className="flex items-center">
                  <DollarSign className="h-4 w-4 mr-1" />
                  ₹{auditorium.price}/hour
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Success Display */}
        {isSuccess && (
          <div className="mx-6 -mb-2 bg-green-50 border border-green-200 rounded-xl p-4">
            <div className="flex items-center">
              <div className="h-5 w-5 bg-green-100 rounded-full flex items-center justify-center mr-3">
                <span className="text-green-600 text-sm">✓</span>
              </div>
              <p className="text-green-700">Booking created successfully! The owner will review your request.</p>
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="mx-6 -mb-2 bg-red-50 border border-red-200 rounded-xl p-4">
            <div className="flex items-center">
              <div className="h-5 w-5 bg-red-100 rounded-full flex items-center justify-center mr-3">
                <span className="text-red-600 text-sm">⚠</span>
              </div>
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Booking Form */}
        <form onSubmit={handleSubmit} className={`p-6 space-y-6 ${isSuccess ? 'opacity-50 pointer-events-none' : ''}`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Event Date *
              </label>
              <input
                type="date"
                required
                value={bookingData.date}
                onChange={(e) => setBookingData({ ...bookingData, date: e.target.value })}
                className="w-full px-4 py-3 border border-gray-600 bg-gray-700 text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Event Type *
              </label>
              <select
                required
                value={bookingData.eventType}
                onChange={(e) => setBookingData({ ...bookingData, eventType: e.target.value })}
                className="w-full px-4 py-3 border border-gray-600 bg-gray-700 text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">Select event type</option>
                <option value="wedding">Wedding</option>
                <option value="conference">Conference</option>
                <option value="cultural">Cultural Event</option>
                <option value="corporate">Corporate Event</option>
                <option value="birthday">Birthday Party</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Start Time *
              </label>
              <input
                type="time"
                required
                value={bookingData.startTime}
                onChange={(e) => setBookingData({ ...bookingData, startTime: e.target.value })}
                className="w-full px-4 py-3 border border-gray-600 bg-gray-700 text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                End Time *
              </label>
              <input
                type="time"
                required
                value={bookingData.endTime}
                onChange={(e) => setBookingData({ ...bookingData, endTime: e.target.value })}
                className="w-full px-4 py-3 border border-gray-600 bg-gray-700 text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Expected Guest Count *
              </label>
              <input
                type="number"
                required
                max={auditorium.capacity}
                value={bookingData.guestCount}
                onChange={(e) => setBookingData({ ...bookingData, guestCount: e.target.value })}
                className="w-full px-4 py-3 border border-gray-600 bg-gray-700 text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder-gray-400"
                placeholder={`Maximum ${auditorium.capacity} guests`}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Special Requests
              </label>
              <textarea
                rows={3}
                value={bookingData.specialRequests}
                onChange={(e) => setBookingData({ ...bookingData, specialRequests: e.target.value })}
                className="w-full px-4 py-3 border border-gray-600 bg-gray-700 text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder-gray-400"
                placeholder="Any special requirements or requests..."
              />
            </div>
          </div>

          {/* Price Summary */}
          {calculateTotal() > 0 && (
            <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Total Amount:</span>
                <span className="text-2xl font-bold text-indigo-600">₹{calculateTotal().toLocaleString()}</span>
              </div>
              <p className="text-sm text-gray-400 mt-1">
                Duration: {((new Date(`2000-01-01T${bookingData.endTime}`) - new Date(`2000-01-01T${bookingData.startTime}`)) / (1000 * 60 * 60)).toFixed(1)} hours
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex space-x-4">
            <button
              type="button"
              onClick={() => {
                resetForm();
                onClose();
              }}
              className="flex-1 bg-gray-700 text-gray-300 px-6 py-3 rounded-lg hover:bg-gray-600 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isSuccess}
              className={`flex-1 px-6 py-3 rounded-lg transition-colors font-medium flex items-center justify-center ${
                isSuccess 
                  ? 'bg-green-600 text-white cursor-default' 
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed'
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin -ml-1 mr-3 h-5 w-5" />
                  Creating Booking...
                </>
              ) : isSuccess ? (
                <>
                  <CheckCircle className="h-5 w-5 mr-2" />
                  Booking Created!
                </>
              ) : (
                'Confirm Booking'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};