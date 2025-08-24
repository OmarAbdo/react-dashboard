import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/shared/api';
import { productsSchema, productSchema, type Product } from '@/shared/api/schemas/product';
import { Button, Input, Modal } from '@/shared/ui';

const fetchProducts = async () => {
  const { data } = await api.get('/products');
  return productsSchema.parse(data);
};

const deleteProduct = async (id: number) => {
  await api.delete(`/products/${id}`);
};

const createProduct = async (product: Omit<Product, 'id'>) => {
  const { data } = await api.post('/products', product);
  return productSchema.parse(data);
};

const updateProduct = async (product: Product) => {
  const { data } = await api.put(`/products/${product.id}`, product);
  return productSchema.parse(data);
};

const productFormSchema = productSchema.omit({ id: true });
type ProductFormInputs = z.infer<typeof productFormSchema>;

export const ProductManagementPage = () => {
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const queryClient = useQueryClient();
  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm<ProductFormInputs>({
    resolver: zodResolver(productFormSchema),
  });

  const { data: products, error, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
  });

  const deleteMutation = useMutation({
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
  });

  const createMutation = useMutation({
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
  });

  const updateMutation = useMutation({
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
  });

  useEffect(() => {
    if (selectedProduct) {
      setValue('name', selectedProduct.name);
      setValue('description', selectedProduct.description);
      setValue('price', selectedProduct.price);
    }
  }, [selectedProduct, setValue]);

  const onCreateSubmit = (data: ProductFormInputs) => {
    createMutation.mutate(data);
    reset();
    setCreateModalOpen(false);
  };

  const onEditSubmit = (data: ProductFormInputs) => {
    if (selectedProduct) {
      updateMutation.mutate({ ...data, id: selectedProduct.id });
      reset();
      setEditModalOpen(false);
      setSelectedProduct(null);
    }
  };

  const openEditModal = (product: Product) => {
    setSelectedProduct(product);
    setEditModalOpen(true);
  };

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>An error occurred: {error.message}</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold">Product Management</h1>
        <Button onClick={() => setCreateModalOpen(true)}>Create Product</Button>
      </div>

      <Modal isOpen={isCreateModalOpen} onClose={() => setCreateModalOpen(false)} title="Create Product">
        <form onSubmit={handleSubmit(onCreateSubmit)} className="space-y-6">
          <Input
            label="Name"
            {...register('name')}
            error={errors.name?.message}
          />
          <Input
            label="Description"
            {...register('description')}
            error={errors.description?.message}
          />
          <Input
            label="Price"
            type="number"
            {...register('price', { valueAsNumber: true })}
            error={errors.price?.message}
          />
          <Button type="submit" className="w-full">
            Create
          </Button>
        </form>
      </Modal>

      <Modal isOpen={isEditModalOpen} onClose={() => setEditModalOpen(false)} title="Edit Product">
        <form onSubmit={handleSubmit(onEditSubmit)} className="space-y-6">
          <Input
            label="Name"
            {...register('name')}
            error={errors.name?.message}
          />
          <Input
            label="Description"
            {...register('description')}
            error={errors.description?.message}
          />
          <Input
            label="Price"
            type="number"
            {...register('price', { valueAsNumber: true })}
            error={errors.price?.message}
          />
          <Button type="submit" className="w-full">
            Update
          </Button>
        </form>
      </Modal>

      <div className="bg-white shadow-md rounded">
        <table className="min-w-full table-auto">
          <thead>
            <tr className="bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
              <th className="py-3 px-6 text-left">ID</th>
              <th className="py-3 px-6 text-left">Name</th>
              <th className="py-3 px-6 text-center">Price</th>
              <th className="py-3 px-6 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="text-gray-600 text-sm font-light">
            {products?.map((product) => (
              <tr key={product.id} className="border-b border-gray-200 hover:bg-gray-100">
                <td className="py-3 px-6 text-left whitespace-nowrap">{product.id}</td>
                <td className="py-3 px-6 text-left">{product.name}</td>
                <td className="py-3 px-6 text-center">${product.price}</td>
                <td className="py-3 px-6 text-center">
                  <div className="flex item-center justify-center">
                    <Button
                      onClick={() => openEditModal(product)}
                      size="small"
                      className="mr-2"
                    >
                      Edit
                    </Button>
                    <Button
                      onClick={() => deleteMutation.mutate(product.id)}
                      variant="secondary"
                      size="small"
                    >
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
