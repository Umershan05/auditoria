import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { auditoriumService } from '../services/auditoriumService';
import { blockedDateService } from '../services/blockedDateService';
import { AuditoriumResponse, BlockedDate } from '../types';
import BlockedDateManager from '../components/Auditorium/BlockedDateManager';

const BlockedDatesPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [auditoriums, setAuditoriums] = useState<AuditoriumResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedAuditorium, setSelectedAuditorium] = useState<AuditoriumResponse | null>(null);

  useEffect(() => {
    if (user && user.id) {
      loadOwnerAuditoriums();
    }
  }, [user]);

  const loadOwnerAuditoriums = async () => {
    try {
      setLoading(true);
      setError(null);
      
      if (!user || !user.id) {
        setError('User not authenticated');
        return;
      }
      
      const data = await auditoriumService.getMyAuditoriums();
      setAuditoriums(data);
      if (data.length > 0) {
        setSelectedAuditorium(data[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load auditoriums');
    } finally {
      setLoading(false);
    }
  };

  const handleBlockedDatesChange = () => {
    // Refresh the auditorium list when blocked dates change
    loadOwnerAuditoriums();
  };

  if (!user || user.role !== 1) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600">Only auditorium owners can access this page.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your auditoriums...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={loadOwnerAuditoriums}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (auditoriums.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">No Auditoriums Found</h1>
          <p className="text-gray-600 mb-4">You need to create an auditorium first to manage blocked dates.</p>
          <button
            onClick={() => navigate('/auditoriums/add')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Create Auditorium
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Blocked Dates Management</h1>
              <p className="text-gray-600 mt-2">Manage unavailable dates for your auditoriums</p>
            </div>
            <button
              onClick={() => window.history.back()}
              className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
            >
              Back
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Auditorium Selector */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Select Auditorium</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {auditoriums.map((auditorium) => (
              <div
                key={auditorium.id}
                onClick={() => setSelectedAuditorium(auditorium)}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedAuditorium?.id === auditorium.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <h3 className="font-medium text-gray-900">{auditorium.name}</h3>
                <p className="text-sm text-gray-600">{auditorium.location}</p>
                <p className="text-sm text-gray-500">Capacity: {auditorium.capacity}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Blocked Dates Manager */}
        {selectedAuditorium && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <BlockedDateManager
              auditoriumId={selectedAuditorium.id}
              auditoriumName={selectedAuditorium.name || ''}
              onBlockedDatesChange={handleBlockedDatesChange}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default BlockedDatesPage;
