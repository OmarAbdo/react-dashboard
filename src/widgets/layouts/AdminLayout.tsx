import React, { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';

/**
 * A layout for all admin dashboard pages.
 * It includes a collapsible sidebar and a main content area.
 */
export const AdminLayout = () => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside
        className={`bg-gray-800 text-white ${
          isSidebarOpen ? 'w-64' : 'w-20'
        } transition-all duration-300`}
      >
        <div className="p-4">
          <h1 className="text-xl font-bold">Admin</h1>
        </div>
        <nav className="mt-4">
          <NavLink to="/admin" className="block py-2.5 px-4 rounded transition duration-200 hover:bg-gray-700" end>
            Dashboard
          </NavLink>
          <NavLink to="/admin/users" className="block py-2.5 px-4 rounded transition duration-200 hover:bg-gray-700">
            Users
          </NavLink>
          <NavLink to="/admin/products" className="block py-2.5 px-4 rounded transition duration-200 hover:bg-gray-700">
            Products
          </NavLink>
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white shadow p-4 flex justify-between items-center">
          <button onClick={() => setSidebarOpen(!isSidebarOpen)}>
            Toggle Sidebar
          </button>
          <div>User Info</div>
        </header>
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-200 p-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
