import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { Header } from './components/Layout/Header';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { Dashboard } from './components/Dashboard/Dashboard';
import { ProtectedRoute } from './components/Guards/RouteGuard';
import { AuditoriumList } from './components/Auditorium/AuditoriumList';
import { AuditoriumForm } from './components/Auditorium/AuditoriumForm';
import AuditoriumDetails from './components/Auditorium/AuditoriumDetails';
import BlockedDatesPage from './pages/BlockedDatesPage';
import { MyBookings } from './pages/MyBookings';
import { OwnerBookings } from './pages/OwnerBookings';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-900">
          <Header />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />

            {/* Auditorium Routes */}
            <Route path="/auditoriums" element={<AuditoriumList />} />
            <Route path="/auditoriums/:id" element={<AuditoriumDetails />} />
            
            {/* Protected Auditorium Routes */}
            <Route 
              path="/auditoriums/my" 
              element={
                <ProtectedRoute>
                  <AuditoriumList ownerView={true} />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/auditoriums/add" 
              element={
                <ProtectedRoute>
                  <AuditoriumForm />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/blocked-dates" 
              element={
                <ProtectedRoute>
                  <BlockedDatesPage />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/auditoriums/:id/edit" 
              element={
                <ProtectedRoute>
                  <AuditoriumForm isEditing={true} />
                </ProtectedRoute>
              } 
            />

            {/* Booking Routes */}
            <Route 
              path="/bookings" 
              element={
                <ProtectedRoute>
                  <MyBookings />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/owner-bookings" 
              element={
                <ProtectedRoute>
                  <OwnerBookings />
                </ProtectedRoute>
              } 
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;