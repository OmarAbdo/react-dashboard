import { api } from '@/shared/api';
import { productsSchema, productSchema, type Product } from '@/shared/api/schemas/product';

export const getProducts = async () => {
  const { data } = await api.get('/products');
  return productsSchema.parse(data);
};

export const getProduct = async (id: string) => {
  const { data } = await api.get(`/products/${id}`);
  return productSchema.parse(data);
};

export const createProduct = async (product: Omit<Product, 'id'>) => {
  const { data } = await api.post('/products', product);
  return productSchema.parse(data);
};

export const updateProduct = async (product: Product) => {
  const { data } = await api.put(`/products/${product.id}`, product);
  return productSchema.parse(data);
};

export const deleteProduct = async (id: number) => {
  await api.delete(`/products/${id}`);
};
