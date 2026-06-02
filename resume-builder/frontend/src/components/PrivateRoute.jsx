import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/store';

export default function PrivateRoute({ children }) {
  const { accessToken } = useAuthStore();

  if (!accessToken) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
