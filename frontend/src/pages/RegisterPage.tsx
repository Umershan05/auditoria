import React from 'react';
import { Register } from '../components/Auth/Register';
import { useNavigate } from 'react-router-dom';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();

  const handleSwitchToLogin = () => {
    navigate('/login');
  };

  const handleClose = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900/90 via-purple-900/90 to-indigo-900/90 backdrop-blur-[2px] flex items-center justify-center p-4">
      <Register onSwitchToLogin={handleSwitchToLogin} onClose={handleClose} />
    </div>
  );
};
