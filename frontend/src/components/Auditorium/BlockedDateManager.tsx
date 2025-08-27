import React, { useState, useEffect } from 'react';
import { BlockedDate, CreateBlockedDateRequest } from '../../types';
import { blockedDateService } from '../../services/blockedDateService';
import { useAuth } from '../../contexts/AuthContext';
import './BlockedDateManager.css';

interface BlockedDateManagerProps {
  auditoriumId: string;
  auditoriumName: string;
  onBlockedDatesChange?: () => void;
}

const BlockedDateManager: React.FC<BlockedDateManagerProps> = ({
  auditoriumId,
  auditoriumName,
  onBlockedDatesChange
}) => {
  const { user } = useAuth();
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingDate, setEditingDate] = useState<BlockedDate | null>(null);
  const [formData, setFormData] = useState<CreateBlockedDateRequest>({
    date: ''
    // reason: '' // Temporarily commented out until backend is updated
  });

  // Check if user is the owner of this auditorium
  const isOwner = user?.role === 1; // Assuming 1 is Owner role

  useEffect(() => {
    if (auditoriumId) {
      loadBlockedDates();
    }
  }, [auditoriumId]);

  const loadBlockedDates = async () => {
    try {
      setLoading(true);
      setError(null);
      const dates = await blockedDateService.getBlockedDatesByAuditorium(auditoriumId);
      setBlockedDates(dates);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load blocked dates');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.date) {
      setError('Please select a date');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Ensure the date is in YYYY-MM-DD format
      console.log('Debug - Original date format:', formData.date);
      console.log('Debug - Date object:', new Date(formData.date));
      const formattedDate = new Date(formData.date).toISOString().split('T')[0];
      console.log('Debug - Formatted date:', formattedDate);
      const formattedFormData = { ...formData, date: formattedDate };

      if (editingDate) {
        await blockedDateService.updateBlockedDate(editingDate.id, formattedFormData);
      } else {
        console.log('Debug - Creating blocked date with data:', { auditoriumId, formattedFormData });
        await blockedDateService.createBlockedDate(auditoriumId, formattedFormData);
      }

      setFormData({ date: '' });
      setEditingDate(null);
      setShowAddForm(false);
      await loadBlockedDates();
      onBlockedDatesChange?.();
    } catch (err) {
      console.error('Error saving blocked date:', err);
      
      // Handle different error response formats
      let errorMessage = 'Failed to save blocked date';
      
      if (err instanceof Error) {
        if (err.message.includes('Cannot block') || err.message.includes('existing bookings')) {
          errorMessage = err.message;
        } else if (err.message.includes('already blocked')) {
          errorMessage = err.message;
        } else {
          errorMessage = err.message;
        }
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (blockedDate: BlockedDate) => {
    setEditingDate(blockedDate);
    setFormData({
      date: blockedDate.date
      // reason: blockedDate.reason || '' // Temporarily commented out until backend is updated
    });
    setShowAddForm(true);
  };

  const handleDelete = async (blockedDateId: number) => {
    if (!window.confirm('Are you sure you want to delete this blocked date?')) {
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await blockedDateService.deleteBlockedDate(blockedDateId);
      await loadBlockedDates();
      onBlockedDatesChange?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete blocked date');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({ date: '' });
    setEditingDate(null);
    setShowAddForm(false);
    setError(null);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (!isOwner) {
    return (
      <div className="blocked-date-manager">
        <h3>Blocked Dates</h3>
        <p className="text-muted">Only auditorium owners can manage blocked dates.</p>
      </div>
    );
  }

  return (
    <div className="blocked-date-manager">
      <div className="blocked-date-header">
        <h3>Blocked Dates for {auditoriumName}</h3>
        {!showAddForm && (
          <button
            className="btn btn-primary"
            onClick={() => setShowAddForm(true)}
            disabled={loading}
          >
            Add Blocked Date
          </button>
        )}
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {showAddForm && (
        <div className="blocked-date-form">
          <h4>{editingDate ? 'Edit Blocked Date' : 'Add New Blocked Date'}</h4>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="date">Date *</label>
              <input
                type="date"
                id="date"
                className="form-control"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>
            
            {/* Temporarily commented out until backend is updated
            <div className="form-group">
              <label htmlFor="reason">Reason (Optional)</label>
              <textarea
                id="reason"
                className="form-control"
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                rows={3}
                placeholder="Enter reason for blocking this date..."
              />
            </div>
            */}

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Saving...' : (editingDate ? 'Update' : 'Add')}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCancel}
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="blocked-dates-list">
        {loading && blockedDates.length === 0 ? (
          <div className="text-center">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : blockedDates.length === 0 ? (
          <div className="text-center text-muted">
            <p>No blocked dates configured for this auditorium.</p>
            <p>Add blocked dates to prevent bookings on specific days.</p>
          </div>
        ) : (
          <div className="blocked-dates-grid">
            {blockedDates.map((blockedDate) => (
              <div key={blockedDate.id} className="blocked-date-card">
                <div className="blocked-date-info">
                  <div className="blocked-date-date">
                    {formatDate(blockedDate.date)}
                  </div>
                  {/* Temporarily commented out until backend is updated
                  {blockedDate.reason && (
                    <div className="blocked-date-reason">
                      {blockedDate.reason}
                    </div>
                  )}
                  */}
                </div>
                <div className="blocked-date-actions">
                  <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => handleEdit(blockedDate)}
                    disabled={loading}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => handleDelete(blockedDate.id)}
                    disabled={loading}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BlockedDateManager;
