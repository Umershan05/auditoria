import React from 'react';
import { Login } from '../components/Auth/Login';
import { useNavigate } from 'react-router-dom';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();

  const handleSwitchToRegister = () => {
    navigate('/register');
  };

  const handleClose = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900/90 via-purple-900/90 to-indigo-900/90 backdrop-blur-[2px] flex items-center justify-center p-4">
      <Login onSwitchToRegister={handleSwitchToRegister} onClose={handleClose} />
    </div>
  );
};
