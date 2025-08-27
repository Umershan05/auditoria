import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Calendar as CalendarIcon,
  MapPin, 
  Phone, 
  Mail, 
  Edit, 
  Trash2,
  Eye,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Ban
} from 'lucide-react';
import { format, addDays, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek, isToday, isSameMonth as isSameMonthFn } from 'date-fns';
import { auditoriumService } from '../../services/auditoriumService';
import { blockedDateService } from '../../services/blockedDateService';
import { useAuth } from '../../contexts/AuthContext';
import './AuditoriumDetails.css';

interface Event {
  id: number;
  title: string;
  date: string;
  type: 'booking' | 'blocked';
  status?: 'pending' | 'approved' | 'rejected' | 'cancelled';
  startTime?: string;
  endTime?: string;
}

const AuditoriumDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [auditorium, setAuditorium] = useState<any>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date(2025, 7, 1)); // August 2025
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Check if current user is the owner
  const isOwner = user && auditorium && user.id === auditorium.ownerId;

  const fetchAuditorium = useCallback(async () => {
    if (!id) return;
    
    try {
      const data = await auditoriumService.getAuditoriumById(parseInt(id));
      setAuditorium(data);
    } catch (err) {
      console.error('Error fetching auditorium:', err);
      setError('Failed to fetch auditorium details');
      // Fallback auditorium object to prevent black screen
      setAuditorium({
        id: parseInt(id),
        name: 'Loading...',
        description: 'Loading...',
        address: 'Loading...',
        phone: 'Loading...',
        email: 'Loading...',
        ownerId: '',
        images: [],
        blockedDates: []
      });
    }
  }, [id]);

  const fetchAvailability = useCallback(async () => {
    if (!id) return;
    
    try {
      const startDate = format(currentMonth, 'yyyy-MM-dd');
      const endDate = format(endOfMonth(currentMonth), 'yyyy-MM-dd');
      
      // Fetch both availability and blocked dates
      const [availability, blockedDates] = await Promise.all([
        auditoriumService.getAuditoriumAvailability(id, startDate, endDate).catch(() => []),
        blockedDateService.getBlockedDatesByAuditorium(id).catch(() => [])
      ]);
      
      // Transform availability data into calendar events
      const availabilityEvents: Event[] = availability.map((booking: any) => ({
        id: booking.id,
        title: `Booking - ${booking.userName || 'User'}`,
        date: booking.date,
        type: 'booking' as const,
        status: booking.status,
        startTime: booking.startTime,
        endTime: booking.endTime
      }));

      // Transform blocked dates into calendar events
      const blockedEvents: Event[] = blockedDates.map((blocked: any) => ({
        id: blocked.id,
        title: blocked.reason || 'Blocked Date',
        date: format(new Date(blocked.date), 'yyyy-MM-dd'),
        type: 'blocked' as const
      }));

      setEvents([...availabilityEvents, ...blockedEvents]);
    } catch (err) {
      console.error('Error fetching availability:', err);
      setEvents([]);
    }
  }, [id, currentMonth]);

  useEffect(() => {
    fetchAuditorium();
  }, [fetchAuditorium]);

  useEffect(() => {
    fetchAvailability();
  }, [fetchAvailability]);

  // Auto-navigate to month with blocked dates
  useEffect(() => {
    if (events.length > 0) {
      const blockedEvents = events.filter(e => e.type === 'blocked');
      if (blockedEvents.length > 0) {
        const firstBlockedDate = new Date(blockedEvents[0].date);
        setCurrentMonth(new Date(firstBlockedDate.getFullYear(), firstBlockedDate.getMonth(), 1));
      }
    }
  }, [events]);

  useEffect(() => {
    if (auditorium) {
      setLoading(false);
    }
  }, [auditorium]);

  const handleCalendarNavigate = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      setCurrentMonth(subMonths(currentMonth, 1));
    } else {
      setCurrentMonth(addMonths(currentMonth, 1));
    }
  };

  const goToToday = () => {
    setCurrentMonth(new Date());
    setSelectedDate(new Date());
  };

  const getEventsForDate = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return events.filter(event => event.date === dateStr);
  };

  const getEventColor = (event: Event) => {
    if (event.type === 'blocked') return 'bg-red-100 text-red-800 border-red-200';
    
    switch (event.status) {
      case 'approved': return 'bg-green-100 text-green-800 border-green-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'rejected':
      case 'cancelled': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="h-3 w-3" />;
      case 'pending': return <Clock className="h-3 w-3" />;
      case 'rejected':
      case 'cancelled': return <XCircle className="h-3 w-3" />;
      default: return <AlertCircle className="h-3 w-3" />;
    }
  };

  const renderCalendar = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calendarStart = startOfWeek(monthStart);
    const calendarEnd = endOfWeek(monthEnd);
    
    const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {/* Calendar Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">
              {format(currentMonth, 'MMMM yyyy')}
            </h3>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleCalendarNavigate('prev')}
                className="p-2 hover:bg-blue-500 rounded-lg transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                onClick={goToToday}
                className="px-3 py-1 bg-blue-500 hover:bg-blue-400 rounded-md text-sm font-medium transition-colors"
              >
                Today
              </button>
              <button
                onClick={() => handleCalendarNavigate('next')}
                className="p-2 hover:bg-blue-500 rounded-lg transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Calendar Legend */}
        <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center space-x-6 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Available</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>Booked</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span>Pending</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span>Blocked</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
              <span>Rejected/Cancelled</span>
            </div>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="p-6">
          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-1">
            {days.map((day, index) => {
              const dayEvents = getEventsForDate(day);
              const isCurrentMonth = isSameMonthFn(day, currentMonth);
              const isCurrentDay = isToday(day);
              const isSelected = selectedDate && isSameDay(day, selectedDate);

              return (
                <div
                  key={index}
                  className={`
                    min-h-[80px] p-2 border border-gray-200 cursor-pointer transition-all
                    ${isCurrentMonth ? 'bg-white' : 'bg-gray-50'}
                    ${isCurrentDay ? 'ring-2 ring-blue-500' : ''}
                    ${isSelected ? 'ring-2 ring-blue-600 bg-blue-50' : ''}
                    hover:bg-gray-50
                  `}
                  onClick={() => setSelectedDate(day)}
                >
                  {/* Date Number */}
                  <div className={`
                    text-sm font-medium mb-1
                    ${isCurrentMonth ? 'text-gray-900' : 'text-gray-400'}
                    ${isCurrentDay ? 'text-blue-600 font-bold' : ''}
                  `}>
                    {format(day, 'd')}
                  </div>

                  {/* Events */}
                  <div className="space-y-1">
                    {dayEvents.slice(0, 2).map((event) => (
                      <div
                        key={event.id}
                        className={`
                          text-xs px-2 py-1 rounded border truncate
                          ${getEventColor(event)}
                        `}
                        title={event.title}
                      >
                        <div className="flex items-center space-x-1">
                          {event.type === 'blocked' ? (
                            <Ban className="h-2 w-2" />
                          ) : (
                            getStatusIcon(event.status)
                          )}
                          <span className="truncate">
                            {event.type === 'blocked' ? 'Blocked' : event.title}
                          </span>
                        </div>
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <div className="text-xs text-gray-500 text-center">
                        +{dayEvents.length - 2} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading auditorium details...</p>
        </div>
      </div>
    );
  }

  if (error && !auditorium) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.history.back()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!auditorium) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-400 text-6xl mb-4">🔍</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Auditorium Not Found</h2>
          <p className="text-gray-600 mb-4">The auditorium you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate('/auditoriums')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            View All Auditoriums
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/auditoriums')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <h1 className="text-xl font-semibold text-gray-900">Auditorium Details</h1>
            </div>
            
            {isOwner && (
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => navigate(`/auditoriums/${id}/edit`)}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-xl shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </button>
                <button
                  onClick={() => navigate('/blocked-dates')}
                  className="inline-flex items-center px-4 py-2 border border-orange-300 rounded-xl shadow-sm text-sm font-medium text-orange-700 bg-white hover:bg-orange-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-all duration-200"
                >
                  <CalendarIcon className="h-4 w-4 mr-2" />
                  Blocked Dates
                </button>
                <button
                  onClick={() => {
                    if (window.confirm('Are you sure you want to delete this auditorium?')) {
                      // Handle delete
                    }
                  }}
                  className="inline-flex items-center px-4 py-2 border border-red-300 rounded-xl shadow-sm text-sm font-medium text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-200"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Image and Description */}
          <div className="lg:col-span-2 space-y-6">
            {/* Auditorium Image */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              {auditorium.imageUrls && auditorium.imageUrls.length > 0 ? (
                <img
                  src={`http://localhost:5013${auditorium.imageUrls[0]}`}
                  alt={auditorium.name}
                  className="w-full h-64 object-cover"
                  onError={(e) => {
                    console.error('Failed to load image:', auditorium.imageUrls[0]);
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <div className="w-full h-64 bg-gray-200 flex items-center justify-center">
                  <CalendarIcon className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm text-gray-400 mt-2">No image available</p>
                  <div className="mt-2 text-xs text-gray-400">
                    Debug: ImageUrls array: {JSON.stringify(auditorium.imageUrls)}
                  </div>
                </div>
              )}
            </div>

            {/* Auditorium Name */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{auditorium.name}</h2>
              {auditorium.description && (
                <p className="text-gray-600">{auditorium.description}</p>
              )}
            </div>

            {/* Calendar */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Availability Calendar</h3>
                <div className="text-sm text-gray-500">
                  Total Events: {events.length} | 
                  Bookings: {events.filter(e => e.type === 'booking').length} | 
                  Blocked: {events.filter(e => e.type === 'blocked').length}
                </div>
              </div>
              {renderCalendar()}
            </div>
          </div>

          {/* Right Column - Stats and Contact */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Total Bookings</span>
                  <span className="font-semibold text-gray-900">
                    {events.filter(e => e.type === 'booking').length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Blocked Dates</span>
                  <span className="font-semibold text-gray-900">
                    {events.filter(e => e.type === 'blocked').length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Available Days</span>
                  <span className="font-semibold text-gray-900">30</span>
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-gray-600">Owner: {auditorium.ownerName || 'nisam'}</span>
                </div>
                {auditorium.address && (
                  <div className="flex items-center space-x-3">
                    <MapPin className="h-5 w-5 text-gray-400" />
                    <span className="text-gray-600">{auditorium.address}</span>
                  </div>
                )}
                {auditorium.phone && (
                  <div className="flex items-center space-x-3">
                    <Phone className="h-5 w-5 text-gray-400" />
                    <span className="text-gray-600">{auditorium.phone}</span>
                  </div>
                )}
                {auditorium.email && (
                  <div className="flex items-center space-x-3">
                    <Mail className="h-5 w-5 text-gray-400" />
                    <span className="text-gray-600">{auditorium.email}</span>
                  </div>
                )}
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-gray-600">Status: Available</span>
                </div>
              </div>
            </div>

            {/* Selected Date Details */}
            {selectedDate && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  {format(selectedDate, 'EEEE, MMMM d, yyyy')}
                </h3>
                {getEventsForDate(selectedDate).length > 0 ? (
                  <div className="space-y-2">
                    {getEventsForDate(selectedDate).map((event) => (
                      <div
                        key={event.id}
                        className={`
                          p-3 rounded-lg border
                          ${getEventColor(event)}
                        `}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium">{event.title}</span>
                          {event.type === 'blocked' ? (
                            <Ban className="h-4 w-4 text-red-600" />
                          ) : (
                            getStatusIcon(event.status)
                          )}
                        </div>
                        {event.startTime && event.endTime && (
                          <p className="text-sm opacity-75">
                            {event.startTime} - {event.endTime}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">No events scheduled for this date</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuditoriumDetails;
