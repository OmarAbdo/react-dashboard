import React from 'react';
import { useProductsQuery } from '@/entities/product/queries';
import { ProductCard } from '@/entities/product/ui/ProductCard';

export const ProductListPage = () => {
  const { data: products, error, isLoading } = useProductsQuery();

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
