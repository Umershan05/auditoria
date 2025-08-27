import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Auditorium } from '../../types';
import { auditoriumService } from '../../services/auditoriumService';
import { useAuth } from '../../contexts/AuthContext';
import { Loader2, AlertCircle, Trash2 } from 'lucide-react';

interface AuditoriumFormProps {
  isEditing?: boolean;
}

export const AuditoriumForm: React.FC<AuditoriumFormProps> = ({ isEditing = false }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    capacity: 0,
    pricePerHour: 0
  });
  
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviewUrls, setImagePreviewUrls] = useState<string[]>([]);

  
  // Images are now handled by the backend, no need for local storage

  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);



  useEffect(() => {
    
    if (isEditing && id) {
      const fetchAuditorium = async () => {
        try {
          setIsLoading(true);
          const data = await auditoriumService.getAuditoriumById(id);
          
          // Security check: Only the owner can edit their auditorium
          if (!data.ownerId) {
            setError('Cannot edit auditorium: owner information not available.');
            setIsLoading(false);
            return;
          }
          
          if (data.ownerId !== user?.id && data.ownerId !== user?.username) {
            setError('Access denied: You can only edit auditoriums that you own.');
            setIsLoading(false);
            return;
          }
          
          setFormData({
            name: data.name || '',
            address: data.location || '',
            capacity: data.capacity || 0,
            pricePerHour: data.price || 0
          });
          
          // Images are now handled by the backend
          
          setIsLoading(false);
        } catch (err) {
          console.error('Error fetching auditorium:', err);
          setError('Failed to load auditorium details. Please try again later.');
          setIsLoading(false);
        }
      };
      
              fetchAuditorium();
      }
    }, [isEditing, id, user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    if (name === 'capacity' || name === 'pricePerHour') {
      setFormData(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    // Validate file types
    const validFiles = files.filter(file => 
      file.type.startsWith('image/') && 
      ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)
    );
    
    if (validFiles.length !== files.length) {
      setError('Only JPG, PNG, and WebP images are allowed.');
      setTimeout(() => setError(null), 5000);
    }
    
    // Limit to 5 images
    if (selectedImages.length + validFiles.length > 5) {
      setError('Maximum 5 images allowed.');
      setTimeout(() => setError(null), 5000);
      return;
    }
    
    // Check file sizes (max 10MB each)
    const oversizedFiles = validFiles.filter(file => file.size > 10 * 1024 * 1024);
    if (oversizedFiles.length > 0) {
      setError('Images must be smaller than 10MB each.');
      setTimeout(() => setError(null), 5000);
      return;
    }
    
    setSelectedImages(prev => [...prev, ...validFiles]);
    
    // Create compressed preview URLs and store them locally
    validFiles.forEach(file => {
      compressAndStoreImage(file);
    });
  };

  const removeImage = (index: number) => {
    // Clean up blob URL to prevent memory leaks
    if (imagePreviewUrls[index]) {
      URL.revokeObjectURL(imagePreviewUrls[index]);
    }
    
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviewUrls(prev => prev.filter((_, i) => i !== index));
  };

  const compressAndStoreImage = (file: File) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      // Calculate new dimensions (max 800x600)
      const maxWidth = 800;
      const maxHeight = 600;
      let { width, height } = img;
      
      if (width > height) {
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = (width * maxHeight) / height;
          height = maxHeight;
        }
      }
      
      canvas.width = width;
      canvas.height = height;
      
      // Draw and compress
      ctx?.drawImage(img, 0, 0, width, height);
      
      // Convert to compressed JPEG (0.7 quality)
      canvas.toBlob(
        (blob) => {
          if (blob) {
            const compressedUrl = URL.createObjectURL(blob);
            setImagePreviewUrls(prev => [...prev, compressedUrl]);
          }
        },
        'image/jpeg',
        0.7
      );
    };
    
    img.src = URL.createObjectURL(file);
  };

  // Images are now handled by the backend, no need for local storage functions





  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    
    try {
      setIsSaving(true);
      
      if (!formData.name || !formData.address || formData.capacity <= 0 || formData.pricePerHour <= 0) {
        setError('Please fill in all required fields');
        setIsSaving(false);
        return;
      }
      
      // Security check: Ensure user is an owner
      if (!user || user.role !== 1) {
        setError('Access denied: Only auditorium owners can perform this action.');
        setIsSaving(false);
        return;
      }
      
      const auditoriumData = {
        name: formData.name,
        capacity: formData.capacity,
        price: formData.pricePerHour,
        location: formData.address,
        images: selectedImages.length > 0 ? selectedImages : undefined
      };
      
      console.log('Submitting auditorium data:', {
        ...auditoriumData,
        images: selectedImages.length > 0 ? `${selectedImages.length} images selected` : 'No images'
      });
      
      if (selectedImages.length > 0) {
        console.log('Images will be attempted to upload to backend using multipart/form-data');
        console.log('Backend expects: Auditorium.Name, Auditorium.Capacity, Auditorium.Price, Auditorium.Location, Images[]');
        console.log('Note: Backend currently returns 415 error, will fallback to JSON without images');
      }
      
      console.log('Form mode:', isEditing ? 'Editing' : 'Creating');
      console.log('Selected images count:', selectedImages.length);
      
      let auditoriumId: string;
      
      if (isEditing && id) {
        // Update existing auditorium
        await auditoriumService.updateAuditorium(id, auditoriumData);
        auditoriumId = id;
        
        // Images are now handled by the backend, no need for local storage
        
        if (selectedImages.length > 0) {
          setSuccess(`Auditorium updated successfully! Note: ${selectedImages.length} image(s) were not uploaded (backend doesn't support multipart/form-data yet).`);
        } else {
          setSuccess('Auditorium updated successfully!');
        }
      } else {
        // Create new auditorium
        const newAuditorium = await auditoriumService.createAuditorium(auditoriumData);
        auditoriumId = newAuditorium.id;
        
        // Images are now handled by the backend, no need for local storage
        
        if (selectedImages.length > 0) {
          setSuccess(`Auditorium created successfully! Note: ${selectedImages.length} image(s) were not uploaded (backend doesn't support multipart/form-data yet).`);
        } else {
          setSuccess('Auditorium created successfully!');
        }
      }
      

      
      setIsSaving(false);
      
      // Redirect after a short delay to show success message
      setTimeout(() => {
        navigate('/auditoriums/my'); // Redirect to owner's auditorium list
      }, 1500);
    } catch (err) {
      console.error('Error saving auditorium:', err);
      setError('Failed to save auditorium. Please try again later.');
      setIsSaving(false);
    }
  };

  if (!user || user.role !== 1) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-lg border border-red-100 p-8 max-w-md w-full">
          <div className="flex items-center justify-center mb-6">
            <div className="h-16 w-16 bg-red-100 rounded-full flex items-center justify-center">
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600 text-center mb-6">
            You must be an auditorium owner to access this page.
          </p>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-xl hover:bg-blue-700 transition-all duration-200"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50 pb-10">
      {/* Header */}
      <div className="bg-white shadow-lg border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">
              {isEditing ? 'Edit Auditorium' : 'Add New Auditorium'}
            </h1>
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-xl shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-12 w-12 text-blue-600 animate-spin mb-4" />
            <p className="text-lg text-gray-600">Loading auditorium details...</p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
            <div className="flex items-center">
              <div className="h-5 w-5 text-green-600 mr-2">✓</div>
              <p className="text-green-700">{success}</p>
            </div>
          </div>
        )}

        {/* Form */}
        {!isLoading && (
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg border border-blue-100 p-8">
            <div className="space-y-6">
              {/* Basic Information */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                      Auditorium Name *
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name || ''}
                      onChange={handleInputChange}
                      placeholder="Enter auditorium name"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 placeholder-gray-500"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
                      Address *
                    </label>
                    <input
                      type="text"
                      id="address"
                      name="address"
                      value={formData.address || ''}
                      onChange={handleInputChange}
                      placeholder="Enter auditorium address"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900 placeholder-gray-500"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="capacity" className="block text-sm font-medium text-gray-700 mb-1">
                        Capacity (people) *
                      </label>
                      <input
                        type="number"
                        id="capacity"
                        name="capacity"
                        value={formData.capacity || 0}
                        onChange={handleInputChange}
                        min="1"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900"
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="pricePerHour" className="block text-sm font-medium text-gray-700 mb-1">
                        Price per Hour ($) *
                      </label>
                      <input
                        type="number"
                        id="pricePerHour"
                        name="pricePerHour"
                        value={formData.pricePerHour || 0}
                        onChange={handleInputChange}
                        min="0"
                        step="0.01"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-900"
                        required
                      />
                    </div>
                  </div>


                                  </div>
                </div>

                {/* Image Upload Section */}
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Images</h2>
                  <div className="space-y-4">
                    {/* Image Upload Input */}
                    <div>
                      <label htmlFor="images" className="block text-sm font-medium text-gray-700 mb-2">
                        Upload Images (Optional)
                      </label>
                      <div className="flex items-center justify-center w-full">
                        <label htmlFor="images" className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-xl cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                          <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <svg className="w-8 h-8 mb-4 text-gray-500" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16">
                              <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m13 13 4 4L19 4a2 2 0 0 0-2-2v-.581a1 1 0 0 0-1.175-.98l-1.347.347A1 1 0 0 0 13 2.581V13ZM2 9h2l1.5-4.5L7 9h2M2 9a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2H2Z"/>
                            </svg>
                            <p className="mb-2 text-sm text-gray-500">
                              <span className="font-semibold">Click to upload</span> or drag and drop
                            </p>
                            <p className="text-xs text-gray-500">JPG, PNG, WebP (MAX. 5 images)</p>
                            <p className="text-xs text-gray-400 mt-1">Images will be uploaded to backend using multipart/form-data</p>
                          </div>
                          <input 
                            id="images" 
                            type="file" 
                            multiple 
                            accept="image/*"
                            className="hidden" 
                            onChange={handleImageChange}
                          />
                        </label>
                      </div>
                    </div>

                    {/* Image Previews */}
                    {imagePreviewUrls.length > 0 && (
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-2">Selected Images:</p>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                          {imagePreviewUrls.map((url, index) => (
                            <div key={index} className="relative group">
                              <img
                                src={url}
                                alt={`Preview ${index + 1}`}
                                className="w-full h-24 object-cover rounded-lg border border-gray-300"
                              />
                              <button
                                type="button"
                                onClick={() => removeImage(index)}
                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}



                    {/* Backend Image Support Notice */}
                    <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                      <div className="flex items-center">
                        <div className="h-5 w-5 bg-yellow-100 rounded-full flex items-center justify-center mr-3">
                          <span className="text-yellow-600 text-sm">⚠</span>
                        </div>
                        <div>
                          <p className="text-yellow-700 font-medium">Image Upload Status</p>
                          <p className="text-yellow-600 text-sm">
                            Images can be selected but the backend currently returns 415 error for multipart/form-data. 
                            The system will automatically fallback to JSON without images.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

              {/* Submit Button */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full bg-blue-600 text-white py-3 px-6 rounded-xl hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isSaving && <Loader2 className="animate-spin -ml-1 mr-3 h-5 w-5" />}
                  {isSaving
                    ? isEditing ? 'Updating Auditorium...' : 'Creating Auditorium...'
                    : isEditing ? 'Update Auditorium' : 'Create Auditorium'
                  }
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
