import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/shared/api';
import { productSchema } from '@/shared/api/schemas/product';
import { useParams, Link } from 'react-router-dom';

const fetchProduct = async (id: string) => {
  const { data } = await api.get(`/products/${id}`);
  return productSchema.parse(data);
};

export const ProductDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: product, error, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: () => fetchProduct(id!),
    enabled: !!id,
  });

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>An error occurred: {error.message}</div>;

  return (
    <div>
      <Link to="/" className="text-blue-500 hover:underline mb-4 inline-block">
        &larr; Back to Products
      </Link>
      <div className="border rounded-lg p-4 shadow-md">
        <h1 className="text-3xl font-bold">{product?.name}</h1>
        <p>{product?.description}</p>
        <p className="font-bold">${product?.price}</p>
      </div>
    </div>
  );
};
