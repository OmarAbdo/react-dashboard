import React, { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useVirtualizer } from '@tanstack/react-virtual';
import { z } from 'zod';
import { userSchema, type User } from '@/shared/api/schemas/user';
import { Button, Input, Modal, Badge } from '@/shared/ui';
import {
  useUsersQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
} from '@/entities/user/queries';

const userFormSchema = userSchema.omit({ id: true });
type UserFormInputs = z.infer<typeof userFormSchema>;

export const UserManagementPage = () => {
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm<UserFormInputs>({
    resolver: zodResolver(userFormSchema),
  });

  const { data: users, error, isLoading } = useUsersQuery();
  const createMutation = useCreateUserMutation();
  const updateMutation = useUpdateUserMutation();
  const deleteMutation = useDeleteUserMutation();

  const parentRef = useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: users?.length ?? 0,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 50,
  });

  useEffect(() => {
    if (selectedUser) {
      setValue('email', selectedUser.email);
      setValue('role', selectedUser.role);
    }
  }, [selectedUser, setValue]);

  const onCreateSubmit = (data: UserFormInputs) => {
    createMutation.mutate(data, {
      onSuccess: () => {
        reset();
        setCreateModalOpen(false);
      },
    });
  };

  const onEditSubmit = (data: UserFormInputs) => {
    if (selectedUser) {
      updateMutation.mutate({ ...data, id: selectedUser.id }, {
        onSuccess: () => {
          reset();
          setEditModalOpen(false);
          setSelectedUser(null);
        },
      });
    }
  };

  const openEditModal = (user: User) => {
    setSelectedUser(user);
    setEditModalOpen(true);
  };

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>An error occurred: {error.message}</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold">User Management</h1>
        <Button onClick={() => setCreateModalOpen(true)}>Create User</Button>
      </div>

      <Modal isOpen={isCreateModalOpen} onClose={() => setCreateModalOpen(false)} title="Create User">
        <form onSubmit={handleSubmit(onCreateSubmit)} className="space-y-6">
          <Input
            label="Email"
            {...register('email')}
            error={errors.email?.message}
          />
          <Input
            label="Role"
            {...register('role')}
            error={errors.role?.message}
          />
          <Button type="submit" className="w-full">
            Create
          </Button>
        </form>
      </Modal>

      <Modal isOpen={isEditModalOpen} onClose={() => setEditModalOpen(false)} title="Edit User">
        <form onSubmit={handleSubmit(onEditSubmit)} className="space-y-6">
          <Input
            label="Email"
            {...register('email')}
            error={errors.email?.message}
          />
          <Input
            label="Role"
            {...register('role')}
            error={errors.role?.message}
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
              <th className="py-3 px-6 text-left">Email</th>
              <th className="py-3 px-6 text-center">Role</th>
              <th className="py-3 px-6 text-center">Actions</th>
            </tr>
          </thead>
          <tbody style={{ height: `${rowVirtualizer.getTotalSize()}px` }} className="text-gray-600 text-sm font-light relative">
            {rowVirtualizer.getVirtualItems().map((virtualItem) => {
              const user = users?.[virtualItem.index];
              if (!user) return null;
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
                  <td className="py-3 px-6 text-left whitespace-nowrap">{user.id}</td>
                  <td className="py-3 px-6 text-left">{user.email}</td>
                  <td className="py-3 px-6 text-center">
                    <Badge color={user.role === 'admin' ? 'red' : 'blue'}>{user.role}</Badge>
                  </td>
                  <td className="py-3 px-6 text-center">
                    <div className="flex item-center justify-center">
                      <Button
                        onClick={() => openEditModal(user)}
                        size="small"
                        className="mr-2"
                      >
                        Edit
                      </Button>
                      <Button
                        onClick={() => deleteMutation.mutate(user.id)}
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
