import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuditoriumResponse } from '../../types';
import { auditoriumService } from '../../services/auditoriumService';
import { AuditoriumCard } from './AuditoriumCard';
import { SearchFilters } from '../Search/SearchFilters';
import { Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { DeleteConfirmationModal } from './DeleteConfirmationModal';
import { BookingModal } from '../Booking/BookingModal';

interface AuditoriumListProps {
  ownerView?: boolean;
}

export const AuditoriumList: React.FC<AuditoriumListProps> = ({ ownerView = false }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [auditoriums, setAuditoriums] = useState<AuditoriumResponse[]>([]);
  const [filteredAuditoriums, setFilteredAuditoriums] = useState<AuditoriumResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    auditorium: AuditoriumResponse | null;
  }>({ isOpen: false, auditorium: null });
  const [isDeleting, setIsDeleting] = useState(false);
  const [bookingModal, setBookingModal] = useState<{
    isOpen: boolean;
    auditorium: AuditoriumResponse | null;
  }>({ isOpen: false, auditorium: null });
  const [filters, setFilters] = useState({
    location: '',
    date: '',
    capacity: 0,
    maxPrice: 10000
  });

  useEffect(() => {
    const fetchAuditoriums = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        let data: Auditorium[];
        
        if (ownerView) {
          // In owner view, we show all auditoriums for now since backend doesn't provide ownerId
          // TODO: Backend should return ownerId in AuditoriumResponse to enable proper filtering
          if (user) {
            try {
              // Get all auditoriums and filter by owner ID
              const allAuditoriums = await auditoriumService.getAllAuditoriums();
              
              // Filter to only show auditoriums owned by the current user
              data = allAuditoriums.filter(auditorium => auditorium.ownerId === user.id);
            } catch (error) {
              console.error('Error fetching auditoriums:', error);
              data = [];
            }
          } else {
            data = [];
          }
        } else {
          // In user view, we show all approved auditoriums with filters
          data = await auditoriumService.getAllAuditoriums({
            capacity: filters.capacity > 0 ? filters.capacity : undefined,
            location: filters.location || undefined,
            maxPrice: filters.maxPrice > 0 ? filters.maxPrice : undefined
          });
        }
        
        setAuditoriums(data);
        setFilteredAuditoriums(data);
        setIsLoading(false);
      } catch (err) {
        console.error('Error fetching auditoriums:', err);
        setError('Failed to load auditoriums. Please try again later.');
        setIsLoading(false);
      }
    };

    // Only fetch if user is available or if it's not owner view
    if (!ownerView || user) {
      fetchAuditoriums();
    }
  }, [ownerView, user?.id]); // Add user.id as dependency to prevent unnecessary re-fetches

  // Apply filters when they change
  useEffect(() => {
    if (auditoriums.length > 0) {
      let filtered = [...auditoriums];
      
      if (filters.location) {
        filtered = filtered.filter(a => 
          a.location.toLowerCase().includes(filters.location.toLowerCase())
        );
      }
      
      if (filters.capacity > 0) {
        filtered = filtered.filter(a => a.capacity >= filters.capacity);
      }
      
      if (filters.maxPrice < 10000) {
        filtered = filtered.filter(a => a.price <= filters.maxPrice);
      }
      
      setFilteredAuditoriums(filtered);
    }
  }, [filters, auditoriums]);

  const handleSearch = (newFilters: any) => {
    setFilters(newFilters);
  };

  const handleViewDetails = (auditorium: AuditoriumResponse) => {
    navigate(`/auditoriums/${auditorium.id}`);
  };

  const handleBook = (auditorium: AuditoriumResponse) => {
    setBookingModal({ isOpen: true, auditorium });
  };

  const handleEdit = (auditorium: AuditoriumResponse) => {
    // Security check: Ensure user can only edit their own auditoriums
    if (ownerView && user) {
      if (auditorium.ownerId !== user.id) {
        setError('Access denied: You can only edit auditoriums that you own.');
        setTimeout(() => setError(null), 5000);
        return;
      }
    }
    navigate(`/auditoriums/${auditorium.id}/edit`);
  };

  const handleDelete = (auditorium: AuditoriumResponse) => {
    setDeleteModal({ isOpen: true, auditorium });
  };

  const confirmDelete = async () => {
    if (!deleteModal.auditorium) return;
    
    // Security check: Ensure user can only delete their own auditoriums
    if (ownerView && user) {
      if (deleteModal.auditorium.ownerId !== user.id) {
        setError('Access denied: You can only delete auditoriums that you own.');
        setTimeout(() => setError(null), 5000);
        setDeleteModal({ isOpen: false, auditorium: null });
        return;
      }
    }
    
    try {
      setIsDeleting(true);
      await auditoriumService.deleteAuditorium(deleteModal.auditorium.id);
      
      // Remove from local state
      setAuditoriums(prev => prev.filter(a => a.id !== deleteModal.auditorium!.id));
      setFilteredAuditoriums(prev => prev.filter(a => a.id !== deleteModal.auditorium!.id));
      
      // Show success message
      setSuccess(`"${deleteModal.auditorium.name}" has been deleted successfully`);
      
      // Close modal
      setDeleteModal({ isOpen: false, auditorium: null });
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error('Error deleting auditoriums:', error);
      setError('Failed to delete auditorium. Please try again.');
      setTimeout(() => setError(null), 5000);
    } finally {
      setIsDeleting(false);
    }
  };

  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, auditorium: null });
  };

  const closeBookingModal = () => {
    setBookingModal({ isOpen: false, auditorium: null });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50 pb-10">
      {/* Header */}
      <div className="bg-white shadow-lg border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">
              {ownerView ? 'My Auditoriums' : 'Browse Auditoriums'}
            </h1>
            {ownerView && (
              <button
                onClick={() => navigate('/auditoriums/add')}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
              >
                Add New Auditorium
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Filters - Only show in user view */}
        {!ownerView && (
          <div className="mb-8">
            <SearchFilters onSearch={handleSearch} />
          </div>
        )}




        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-12 w-12 text-blue-600 animate-spin mb-4" />
            <p className="text-lg text-gray-600">Loading auditoriums...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-8">
            <div className="flex items-center">
              <AlertCircle className="h-6 w-6 text-red-600 mr-3" />
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Success State */}
        {success && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-8">
            <div className="flex items-center">
              <div className="h-6 w-6 bg-green-100 rounded-full flex items-center justify-center mr-3">
                <span className="text-green-600 text-sm">✓</span>
              </div>
              <p className="text-green-700">{success}</p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && filteredAuditoriums.length === 0 && (
          <div className="text-center py-16 bg-white rounded-2xl shadow-lg border border-blue-100">
            <div className="h-24 w-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {ownerView 
                ? "You haven't added any auditoriums yet" 
                : "No auditoriums found"
              }
            </h3>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">
              {ownerView
                ? "Get started by adding your first auditorium"
                : "Try adjusting your filters or check back later"
              }
            </p>
            {ownerView && (
              <button
                onClick={() => navigate('/auditoriums/add')}
                className="inline-flex items-center px-6 py-3 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
              >
                Add New Auditorium
              </button>
            )}
          </div>
        )}

        {/* Auditorium List */}
        {!isLoading && !error && filteredAuditoriums.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                       {filteredAuditoriums.map((auditorium) => (
                <AuditoriumCard
                  key={auditorium.id}
                  auditorium={auditorium}
                  onBook={handleBook}
                  onViewDetails={handleViewDetails}
                  onEdit={ownerView ? handleEdit : undefined}
                  onDelete={ownerView ? handleDelete : undefined}
                  onBlockedDates={() => navigate('/blocked-dates')}
                  isOwnerView={ownerView}
                  currentUserId={user?.id}
                  currentUsername={user?.username}
                />
              ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        auditorium={deleteModal.auditorium}
        isOpen={deleteModal.isOpen}
        onClose={closeDeleteModal}
        onConfirm={confirmDelete}
        isLoading={isDeleting}
      />

      {/* Booking Modal */}
      {bookingModal.auditorium && (
        <BookingModal
          auditorium={bookingModal.auditorium}
          isOpen={bookingModal.isOpen}
          onClose={closeBookingModal}
        />
      )}
    </div>
  );
};
