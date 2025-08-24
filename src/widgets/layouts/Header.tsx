import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuthStore } from '@/app/store/auth';

export const Header = () => {
  const { user } = useAuthStore();

  return (
    <header className="bg-gray-800 text-white p-4">
      <div className="container mx-auto flex justify-between items-center">
        <NavLink to="/" className="text-xl font-bold">
          My Awesome Shop
        </NavLink>
        <nav className="space-x-4">
          <NavLink to="/" className="hover:underline">
            Products
          </NavLink>
          {user ? (
            <NavLink to="/profile" className="hover:underline">
              Profile
            </NavLink>
          ) : (
            <>
              <NavLink to="/login" className="hover:underline">
                Login
              </NavLink>
              <NavLink to="/register" className="hover:underline">
                Register
              </NavLink>
            </>
          )}
          {user?.role === 'admin' && (
            <NavLink to="/admin" className="hover:underline">
              Admin
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
};
