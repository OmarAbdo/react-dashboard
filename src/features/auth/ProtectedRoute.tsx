import React, { type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/app/store/auth';

interface ProtectedRouteProps {
  children: ReactNode;
}

/**
 * A component that protects routes from unauthorized access.
 * It checks if the user is authenticated and has the 'admin' role.
 */
export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { user } = useAuthStore();

  if (!user || user.role !== 'admin') {
    return <Navigate to="/login" replace />;
  }

  return <div>{children}</div>;
};
