import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { useSilentRefresh } from '@/features/auth/useSilentRefresh';

export const App = () => {
  useSilentRefresh();

  return <RouterProvider router={router} />;
};
