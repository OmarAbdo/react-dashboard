import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLoggingMutation } from '@/shared/lib/useLoggingMutation';
import { getProducts, getProduct, createProduct, updateProduct, deleteProduct } from './api';
import type { Product } from '@/shared/api/schemas/product';

export const productsQueryOptions = {
  queryKey: ['products'],
  queryFn: getProducts,
};

export const productQueryOptions = (id: string) => ({
  queryKey: ['product', id],
  queryFn: () => getProduct(id),
  enabled: !!id,
});

export const useProductsQuery = () => useQuery(productsQueryOptions);

export const useProductQuery = (id: string) => useQuery(productQueryOptions(id));

export const useCreateProductMutation = () => {
  const queryClient = useQueryClient();
  return useLoggingMutation({
    mutationFn: createProduct,
    onMutate: async (newProduct) => {
      await queryClient.cancelQueries({ queryKey: ['products'] });
      const previousProducts = queryClient.getQueryData<Product[]>(['products']);
      queryClient.setQueryData<Product[]>(['products'], (old) =>
        old ? [...old, { ...newProduct, id: Date.now() }] : []
      );
      return { previousProducts };
    },
    onError: (err, variables, context) => {
      if (context?.previousProducts) {
        queryClient.setQueryData<Product[]>(['products'], context.previousProducts);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  }, { action: 'create', entity: 'product' });
};

export const useUpdateProductMutation = () => {
  const queryClient = useQueryClient();
  return useLoggingMutation({
    mutationFn: updateProduct,
    onMutate: async (updatedProduct) => {
      await queryClient.cancelQueries({ queryKey: ['products'] });
      const previousProducts = queryClient.getQueryData<Product[]>(['products']);
      queryClient.setQueryData<Product[]>(['products'], (old) =>
        old?.map((product) =>
          product.id === updatedProduct.id ? updatedProduct : product
        )
      );
      return { previousProducts };
    },
    onError: (err, variables, context) => {
      if (context?.previousProducts) {
        queryClient.setQueryData<Product[]>(['products'], context.previousProducts);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  }, { action: 'update', entity: 'product' });
};

export const useDeleteProductMutation = () => {
  const queryClient = useQueryClient();
  return useLoggingMutation({
    mutationFn: deleteProduct,
    onMutate: async (deletedProductId) => {
      await queryClient.cancelQueries({ queryKey: ['products'] });
      const previousProducts = queryClient.getQueryData<Product[]>(['products']);
      queryClient.setQueryData<Product[]>(['products'], (old) =>
        old?.filter((product) => product.id !== deletedProductId)
      );
      return { previousProducts };
    },
    onError: (err, variables, context) => {
      if (context?.previousProducts) {
        queryClient.setQueryData<Product[]>(['products'], context.previousProducts);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  }, { action: 'delete', entity: 'product' });
};
