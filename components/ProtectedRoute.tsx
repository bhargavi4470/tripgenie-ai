
import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Check if user is logged in via localStorage (set by mock auth service)
  const currentUser = localStorage.getItem('currentUser');

  if (!currentUser) return <Navigate to="/login" replace />;

  return <>{children}</>;
};

export default ProtectedRoute;
