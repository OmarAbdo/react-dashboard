import React from 'react';
import { Link } from 'react-router-dom';
import { type Product } from '@/shared/api/schemas/product';

interface ProductCardProps {
  product: Product;
}

export const ProductCard = React.memo(({ product }: ProductCardProps) => (
  <div className="border rounded-lg p-4 shadow-md">
    <h2 className="text-xl font-bold">{product.name}</h2>
    <p>{product.description}</p>
    <p className="font-bold">${product.price}</p>
    <Link to={`/products/${product.id}`} className="text-blue-500 hover:underline">
      View Details
    </Link>
  </div>
));

ProductCard.displayName = 'ProductCard';
