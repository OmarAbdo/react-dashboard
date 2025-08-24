import React from 'react';
import { useRouteError } from 'react-router-dom';

export const ErrorPage = () => {
  const error = useRouteError() as Error;
  console.error(error);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <h1 className="text-4xl font-bold text-red-600">Oops!</h1>
      <p className="mt-4 text-lg">Sorry, an unexpected error has occurred.</p>
      <p className="mt-2 text-gray-500">
        <i>{error.message || 'Unknown Error'}</i>
      </p>
    </div>
  );
};
