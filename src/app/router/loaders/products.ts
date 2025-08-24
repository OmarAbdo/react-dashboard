import { queryClient } from '@/shared/api/queryClient';
import { productsQueryOptions, productQueryOptions } from '@/entities/product/queries';
import type { LoaderFunctionArgs } from 'react-router-dom';

export const productsLoader = () => {
  return queryClient.ensureQueryData(productsQueryOptions);
};

export const productLoader = ({ params }: LoaderFunctionArgs) => {
  const { id } = params;
  if (!id) {
    throw new Response('Not Found', { status: 404 });
  }
  return queryClient.ensureQueryData(productQueryOptions(id));
};
