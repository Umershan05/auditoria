import React, { useState, useEffect } from 'react';
import { SearchFilters } from '../components/Search/SearchFilters';
import { AuditoriumCard } from '../components/Auditorium/AuditoriumCard';
import { BookingModal } from '../components/Booking/BookingModal';
import { AuthModal } from '../components/Auth/AuthModal';
import { useAuth } from '../contexts/AuthContext';
import { AuditoriumResponse, SearchFilters as SearchFiltersType } from '../types';
import { auditoriumService } from '../services/auditoriumService';
import { MapPin, Star, TrendingUp, Users, Loader2 } from 'lucide-react';

export const HomePage: React.FC = () => {
  const { user } = useAuth();
  const [auditoriums, setAuditoriums] = useState<AuditoriumResponse[]>([]);
  const [filteredAuditoriums, setFilteredAuditoriums] = useState<AuditoriumResponse[]>([]);
  const [selectedAuditorium, setSelectedAuditorium] = useState<AuditoriumResponse | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch real auditoriums from backend
  const fetchAuditoriums = async () => {
    try {
      setIsLoading(true);
      const data = await auditoriumService.getAllAuditoriums();
      setAuditoriums(data);
      setFilteredAuditoriums(data);
    } catch (error) {
      console.error('Error fetching auditoriums:', error);
      // Set empty array if API fails
      setAuditoriums([]);
      setFilteredAuditoriums([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditoriums();
  }, []);

  const handleSearch = (filters: SearchFiltersType) => {
    setIsLoading(true);
    
    // Filter auditoriums based on search criteria
    let filtered = auditoriums.filter(auditorium => {
      const matchesLocation = !filters.location || 
        auditorium.location.toLowerCase().includes(filters.location.toLowerCase());
      const matchesCapacity = !filters.capacity || auditorium.capacity >= filters.capacity;
      const matchesPrice = !filters.maxPrice || auditorium.price <= filters.maxPrice;
      
      return matchesLocation && matchesCapacity && matchesPrice;
    });
    
    setFilteredAuditoriums(filtered);
    setIsLoading(false);
  };

  const handleBook = (auditorium: AuditoriumResponse) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    setSelectedAuditorium(auditorium);
    setShowBookingModal(true);
  };



  const handleViewDetails = (auditorium: AuditoriumResponse) => {
    // Navigate to auditorium details page
    window.location.href = `/auditoriums/${auditorium.id}`;
  };

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Find Perfect Venues
              <span className="block text-indigo-200">Near You</span>
            </h1>
            <p className="text-xl text-indigo-100 mb-8 max-w-2xl mx-auto">
              Discover and book amazing auditoriums for weddings, conferences, and special events. 
              Real-time availability, transparent pricing, instant booking.
            </p>
            
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
              <div className="text-center">
                <div className="text-3xl font-bold mb-2">{auditoriums.length}+</div>
                <div className="text-indigo-200">Venues Listed</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold mb-2">100+</div>
                <div className="text-indigo-200">Happy Customers</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold mb-2">5+</div>
                <div className="text-indigo-200">Cities Covered</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Search Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <SearchFilters onSearch={handleSearch} isLoading={isLoading} />
      </div>

      {/* Results Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-white">
            {isLoading ? 'Searching...' : `${filteredAuditoriums.length} venues found`}
          </h2>
          
          {/* Quick Filters */}
          <div className="flex space-x-2">
            <button className="px-4 py-2 bg-gray-800 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-700 text-sm">
              <Star className="inline h-4 w-4 mr-1" />
              Top Rated
            </button>
            <button className="px-4 py-2 bg-gray-800 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-700 text-sm">
              <TrendingUp className="inline h-4 w-4 mr-1" />
              Popular
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-gray-800 rounded-xl shadow-lg overflow-hidden animate-pulse border border-gray-700">
                <div className="h-48 bg-gray-700"></div>
                <div className="p-6">
                  <div className="h-6 bg-gray-700 rounded mb-3"></div>
                  <div className="h-4 bg-gray-700 rounded mb-2"></div>
                  <div className="h-4 bg-gray-700 rounded w-2/3"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAuditoriums.map((auditorium) => (
              <AuditoriumCard
                key={auditorium.id}
                auditorium={auditorium}
                onBook={handleBook}
                onViewDetails={handleViewDetails}
              />
            ))}
          </div>
        )}

        {!isLoading && filteredAuditoriums.length === 0 && (
          <div className="text-center py-16">
            <MapPin className="h-16 w-16 text-gray-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No venues found</h3>
            <p className="text-gray-400 mb-6">Try adjusting your search filters or location</p>
            <button
              onClick={() => handleSearch({ location: '', date: '', capacity: 0, maxPrice: 10000 })}
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Show All Venues
            </button>
          </div>
        )}
      </div>

      {/* Modals */}
      {selectedAuditorium && (
        <BookingModal
          auditorium={selectedAuditorium}
          isOpen={showBookingModal}
          onClose={() => {
            setShowBookingModal(false);
            setSelectedAuditorium(null);
          }}
          onSuccess={() => {
            // Close modal and show success message
            setShowBookingModal(false);
            setSelectedAuditorium(null);
            // Optionally refresh auditoriums data without page reload
            fetchAuditoriums();
          }}
        />
      )}

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialMode="login"
      />
    </div>
  );
};