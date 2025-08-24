import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { PublicLayout, AdminLayout } from '@/widgets/layouts';
import { ErrorPage } from '@/pages/ErrorPage';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';
import { SuspenseProvider } from '@/app/providers/SuspenseProvider';
import { productsLoader, productLoader } from './loaders/products';
import { usersLoader } from './loaders/users';

const LoginPage = lazy(() => import('@/pages/LoginPage').then(module => ({ default: module.LoginPage })));
const RegisterPage = lazy(() => import('@/pages/RegisterPage').then(module => ({ default: module.RegisterPage })));
const ProductListPage = lazy(() => import('@/pages/ProductListPage').then(module => ({ default: module.ProductListPage })));
const ProductDetailPage = lazy(() => import('@/pages/ProductDetailPage').then(module => ({ default: module.ProductDetailPage })));
const AdminDashboardPage = lazy(() => import('@/pages/AdminDashboardPage').then(module => ({ default: module.AdminDashboardPage })));
const UserManagementPage = lazy(() => import('@/pages/UserManagementPage').then(module => ({ default: module.UserManagementPage })));
const ProductManagementPage = lazy(() => import('@/pages/ProductManagementPage').then(module => ({ default: module.ProductManagementPage })));
const ProfilePage = lazy(() => import('@/pages/ProfilePage').then(module => ({ default: module.ProfilePage })));

/**
 * The main router configuration for the application.
 */
export const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        loader: productsLoader,
        element: <SuspenseProvider><ProductListPage /></SuspenseProvider>,
      },
      {
        path: 'products/:id',
        loader: productLoader,
        element: <SuspenseProvider><ProductDetailPage /></SuspenseProvider>,
      },
      {
        path: 'login',
        element: <SuspenseProvider><LoginPage /></SuspenseProvider>,
      },
      {
        path: 'register',
        element: <SuspenseProvider><RegisterPage /></SuspenseProvider>,
      },
      {
        path: 'profile',
        element: <SuspenseProvider><ProfilePage /></SuspenseProvider>,
      },
    ],
  },
  {
    path: '/admin',
    element: (
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <SuspenseProvider><AdminDashboardPage /></SuspenseProvider>,
      },
      {
        path: 'users',
        loader: usersLoader,
        element: <SuspenseProvider><UserManagementPage /></SuspenseProvider>,
      },
      {
        path: 'products',
        loader: productsLoader,
        element: <SuspenseProvider><ProductManagementPage /></SuspenseProvider>,
      },
    ],
  },
]);
