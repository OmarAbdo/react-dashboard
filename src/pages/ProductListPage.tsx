import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/shared/api';
import { productsSchema, type Product } from '@/shared/api/schemas/product';
import { Link } from 'react-router-dom';

const fetchProducts = async () => {
  const { data } = await api.get('/products');
  return productsSchema.parse(data);
};

const ProductCard = ({ product }: { product: Product }) => (
  <div className="border rounded-lg p-4 shadow-md">
    <h2 className="text-xl font-bold">{product.name}</h2>
    <p>{product.description}</p>
    <p className="font-bold">${product.price}</p>
    <Link to={`/products/${product.id}`} className="text-blue-500 hover:underline">
      View Details
    </Link>
  </div>
);

export const ProductListPage = () => {
  const { data: products, error, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
  });

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>An error occurred: {error.message}</div>;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-4">Products</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products?.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};
