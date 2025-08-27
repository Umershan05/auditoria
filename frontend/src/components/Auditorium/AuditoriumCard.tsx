import React from 'react';
import { MapPin, Users, DollarSign, Star, Calendar, Eye, Edit, Trash2, Delete } from 'lucide-react';
import { AuditoriumResponse } from '../../types';

interface AuditoriumCardProps {
  auditorium: AuditoriumResponse;
  onBook: (auditorium: AuditoriumResponse) => void;
  onViewDetails: (auditorium: AuditoriumResponse) => void;
  onEdit?: (auditorium: AuditoriumResponse) => void;
  onDelete?: (auditorium: AuditoriumResponse) => void;
  onBlockedDates?: () => void;
  isOwnerView?: boolean;
  currentUserId?: string;
  currentUsername?: string;
}

export const AuditoriumCard: React.FC<AuditoriumCardProps> = ({ 
  auditorium, 
  onBook, 
  onViewDetails,
  onEdit,
  onDelete,
  onBlockedDates,
  isOwnerView = false,
  currentUserId,
  currentUsername
}) => {


  return (
    <div className="bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 border border-gray-700">
      {/* Image Gallery */}
      <div className="relative h-48 bg-gray-700">
        {(() => {
          // Check for backend images first
          if (auditorium.imageUrls && auditorium.imageUrls.length > 0) {
            return (
              <img
                src={`http://localhost:5013${auditorium.imageUrls[0]}`}
                alt={auditorium.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  console.error('Failed to load image:', auditorium.imageUrls[0]);
                  e.currentTarget.style.display = 'none';
                }}
              />
            );
          }
          
          // Check for local images (fallback)
          try {
            const localImages = localStorage.getItem(`auditorium_images_${auditorium.id}`);
            if (localImages) {
              const imageUrls = JSON.parse(localImages);
              if (imageUrls && imageUrls.length > 0) {
                return (
                  <img
                    src={imageUrls[0]}
                    alt={auditorium.name}
                    className="w-full h-full object-cover"
                  />
                );
              }
            }
          } catch (error) {
            console.error('Error parsing local images:', error);
          }
          
          // No images available
          return (
            <div className="w-full h-full flex flex-col items-center justify-center text-gray-500">
              <Calendar className="h-12 w-12 mb-2" />
              <p className="text-xs text-center">No images available</p>
              <p className="text-xs text-center text-gray-600">Upload images to get started</p>
            </div>
          );
        })()}
        <div className="absolute top-4 right-4 bg-white px-2 py-1 rounded-full text-sm font-semibold text-indigo-600">
          ₹{auditorium.price}/hr
        </div>
        {/* Blocked Dates Indicator */}
        {auditorium.blockedDates && auditorium.blockedDates.length > 0 && (
          <div className="absolute top-4 left-4 bg-orange-500 text-white px-2 py-1 rounded-full text-xs font-medium">
            {auditorium.blockedDates.length} blocked date{auditorium.blockedDates.length !== 1 ? 's' : ''}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-xl font-bold text-white">{auditorium.name}</h3>
          <div className="flex items-center space-x-1">
            <Star className="h-4 w-4 text-yellow-400 fill-current" />
            <span className="text-sm text-gray-400">4.8</span>
          </div>
        </div>

        <div className="flex items-center text-gray-400 mb-3">
          <MapPin className="h-4 w-4 mr-1" />
          <span className="text-sm">{auditorium.location}</span>
        </div>

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center text-gray-400">
            <Users className="h-4 w-4 mr-1" />
            <span className="text-sm">Up to {auditorium.capacity} guests</span>
          </div>
          <div className="flex items-center text-gray-400">
            <DollarSign className="h-4 w-4 mr-1" />
            <span className="text-sm">₹{auditorium.price}/hour</span>
          </div>
        </div>





        {/* Actions */}
        <div className="grid grid-cols-4 gap-2">
          {isOwnerView ? (
            <>
              <button
                onClick={() => onViewDetails(auditorium)}
                className="col-span-1 bg-gradient-to-r from-gray-600 to-gray-700 text-white p-3 rounded-xl hover:from-gray-500 hover:to-gray-600 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 border border-gray-500/20"
                title="View Details"
              >
                <div className="flex items-center justify-center">
                  <Eye className="h-5 w-5" />
                </div>
              </button>
              {/* Only show Edit/Delete buttons if user owns this auditorium */}
              {currentUserId === auditorium.ownerId ? (
                <>
                  <button
                    onClick={() => onEdit?.(auditorium)}
                    className="col-span-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white p-3 rounded-xl hover:from-blue-400 hover:to-blue-500 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 border border-blue-400/20"
                    title="Edit"
                  >
                    <div className="flex items-center justify-center">
                      <Edit className="h-5 w-5" />
                    </div>
                  </button>
                  <button
                    onClick={onBlockedDates}
                    className="col-span-1 bg-gradient-to-r from-orange-500 to-orange-600 text-white p-3 rounded-xl hover:from-orange-400 hover:to-orange-500 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 border border-orange-400/20"
                    title="Manage Blocked Dates"
                  >
                    <div className="flex items-center justify-center">
                      <Calendar className="h-5 w-5" />
                    </div>
                  </button>
                  <button
                    onClick={() => onDelete?.(auditorium)}
                    className="col-span-1 bg-gradient-to-r from-red-500 to-red-600 text-white p-3 rounded-xl hover:from-red-400 hover:to-red-500 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 border border-red-400/20"
                    title="Delete"
                  >
                    <div className="flex items-center justify-center">
                      <Trash2 className="h-5 w-5" />
                    </div>
                  </button>
                </>
              ) : (
                <div className="flex-1 text-center text-gray-400 text-sm py-3 bg-gray-800/50 rounded-xl border border-gray-600/30">
                  Not owned by you
                </div>
              )}
            </>
          ) : (
            <>
              <button
                onClick={() => onViewDetails(auditorium)}
                className="col-span-2 bg-gradient-to-r from-gray-600 to-gray-700 text-white p-3 rounded-xl hover:from-gray-500 hover:to-gray-600 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 border border-gray-500/20"
                title="View Details"
              >
                <div className="flex items-center justify-center">
                  <Eye className="h-5 w-5" />
                </div>
              </button>
              <button
                onClick={() => onBook(auditorium)}
                className="col-span-2 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white p-3 rounded-xl hover:from-indigo-400 hover:to-indigo-500 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 border border-indigo-400/20"
                title="Book Now"
              >
                <div className="flex items-center justify-center">
                  <Calendar className="h-5 w-5" />
                </div>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};