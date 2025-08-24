import React from 'react';
import { Outlet } from 'react-router-dom';

/**
 * A layout for all public-facing pages.
 * It includes a header, a main content area, and a footer.
 */
export const PublicLayout = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="bg-gray-800 text-white p-4">
        <h1 className="text-xl">My Awesome Shop</h1>
      </header>
      <main className="flex-grow container mx-auto p-4">
        <Outlet />
      </main>
      <footer className="bg-gray-800 text-white p-4 text-center">
        <p>© 2025 My Awesome Shop</p>
      </footer>
    </div>
  );
};
