import React, { Suspense } from 'react';
import { Spinner } from '@/shared/ui/Spinner/Spinner';

export const SuspenseProvider = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<Spinner />}>{children}</Suspense>
);
