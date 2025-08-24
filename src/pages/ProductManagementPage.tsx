import React, { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useVirtualizer } from '@tanstack/react-virtual';
import { z } from 'zod';
import { productSchema, type Product } from '@/shared/api/schemas/product';
import { Button, Input, Modal } from '@/shared/ui';
import {
  useProductsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
} from '@/entities/product/queries';

const productFormSchema = productSchema.omit({ id: true });
type ProductFormInputs = z.infer<typeof productFormSchema>;

export const ProductManagementPage = () => {
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm<ProductFormInputs>({
    resolver: zodResolver(productFormSchema),
  });

  const { data: products, error, isLoading } = useProductsQuery();
  const createMutation = useCreateProductMutation();
  const updateMutation = useUpdateProductMutation();
  const deleteMutation = useDeleteProductMutation();

  const parentRef = useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: products?.length ?? 0,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 50,
  });

  useEffect(() => {
    if (selectedProduct) {
      setValue('name', selectedProduct.name);
      setValue('description', selectedProduct.description);
      setValue('price', selectedProduct.price);
    }
  }, [selectedProduct, setValue]);

  const onCreateSubmit = (data: ProductFormInputs) => {
    createMutation.mutate(data, {
      onSuccess: () => {
        reset();
        setCreateModalOpen(false);
      },
    });
  };

  const onEditSubmit = (data: ProductFormInputs) => {
    if (selectedProduct) {
      updateMutation.mutate({ ...data, id: selectedProduct.id }, {
        onSuccess: () => {
          reset();
          setEditModalOpen(false);
          setSelectedProduct(null);
        },
      });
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

      <div ref={parentRef} className="bg-white shadow-md rounded h-[600px] overflow-auto">
        <table className="min-w-full table-auto">
          <thead>
            <tr className="bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
              <th className="py-3 px-6 text-left">ID</th>
              <th className="py-3 px-6 text-left">Name</th>
              <th className="py-3 px-6 text-center">Price</th>
              <th className="py-3 px-6 text-center">Actions</th>
            </tr>
          </thead>
          <tbody style={{ height: `${rowVirtualizer.getTotalSize()}px` }} className="text-gray-600 text-sm font-light relative">
            {rowVirtualizer.getVirtualItems().map((virtualItem) => {
              const product = products?.[virtualItem.index];
              if (!product) return null;
              return (
                <tr
                  key={virtualItem.key}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: `${virtualItem.size}px`,
                    transform: `translateY(${virtualItem.start}px)`,
                  }}
                  className="border-b border-gray-200 hover:bg-gray-100"
                >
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
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
