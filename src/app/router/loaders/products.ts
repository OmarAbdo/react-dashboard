import { queryClient } from '@/main';
import { getProducts, getProduct } from '@/entities/product/api';
import type { LoaderFunctionArgs } from 'react-router-dom';

export const productsLoader = () => {
  return queryClient.ensureQueryData({
    queryKey: ['products'],
    queryFn: getProducts,
  });
};

export const productLoader = ({ params }: LoaderFunctionArgs) => {
  const { id } = params;
  if (!id) {
    throw new Response('Not Found', { status: 404 });
  }
  return queryClient.ensureQueryData({
    queryKey: ['product', id],
    queryFn: () => getProduct(id),
  });
};
