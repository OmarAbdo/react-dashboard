import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/shared/api';
import { usersSchema, userSchema, type User } from '@/shared/api/schemas/user';
import { Button, Input, Modal } from '@/shared/ui';

const fetchUsers = async () => {
  const { data } = await api.get('/users');
  return usersSchema.parse(data);
};

const deleteUser = async (id: number) => {
  await api.delete(`/users/${id}`);
};

const createUser = async (user: Omit<User, 'id'>) => {
  const { data } = await api.post('/users', user);
  return userSchema.parse(data);
};

const updateUser = async (user: User) => {
  const { data } = await api.put(`/users/${user.id}`, user);
  return userSchema.parse(data);
};

const userFormSchema = userSchema.omit({ id: true });
type UserFormInputs = z.infer<typeof userFormSchema>;

export const UserManagementPage = () => {
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const queryClient = useQueryClient();
  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm<UserFormInputs>({
    resolver: zodResolver(userFormSchema),
  });

  const { data: users, error, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: fetchUsers,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteUser,
    onMutate: async (deletedUserId) => {
      await queryClient.cancelQueries({ queryKey: ['users'] });
      const previousUsers = queryClient.getQueryData<User[]>(['users']);
      queryClient.setQueryData<User[]>(['users'], (old) =>
        old?.filter((user) => user.id !== deletedUserId)
      );
      return { previousUsers };
    },
    onError: (err, variables, context) => {
      if (context?.previousUsers) {
        queryClient.setQueryData<User[]>(['users'], context.previousUsers);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  const createMutation = useMutation({
    mutationFn: createUser,
    onMutate: async (newUser) => {
      await queryClient.cancelQueries({ queryKey: ['users'] });
      const previousUsers = queryClient.getQueryData<User[]>(['users']);
      queryClient.setQueryData<User[]>(['users'], (old) =>
        old ? [...old, { ...newUser, id: Date.now() }] : []
      );
      return { previousUsers };
    },
    onError: (err, variables, context) => {
      if (context?.previousUsers) {
        queryClient.setQueryData<User[]>(['users'], context.previousUsers);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateUser,
    onMutate: async (updatedUser) => {
      await queryClient.cancelQueries({ queryKey: ['users'] });
      const previousUsers = queryClient.getQueryData<User[]>(['users']);
      queryClient.setQueryData<User[]>(['users'], (old) =>
        old?.map((user) =>
          user.id === updatedUser.id ? updatedUser : user
        )
      );
      return { previousUsers };
    },
    onError: (err, variables, context) => {
      if (context?.previousUsers) {
        queryClient.setQueryData<User[]>(['users'], context.previousUsers);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  useEffect(() => {
    if (selectedUser) {
      setValue('email', selectedUser.email);
      setValue('role', selectedUser.role);
    }
  }, [selectedUser, setValue]);

  const onCreateSubmit = (data: UserFormInputs) => {
    createMutation.mutate(data);
    reset();
    setCreateModalOpen(false);
  };

  const onEditSubmit = (data: UserFormInputs) => {
    if (selectedUser) {
      updateMutation.mutate({ ...data, id: selectedUser.id });
      reset();
      setEditModalOpen(false);
      setSelectedUser(null);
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

      <div className="bg-white shadow-md rounded">
        <table className="min-w-full table-auto">
          <thead>
            <tr className="bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
              <th className="py-3 px-6 text-left">ID</th>
              <th className="py-3 px-6 text-left">Email</th>
              <th className="py-3 px-6 text-center">Role</th>
              <th className="py-3 px-6 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="text-gray-600 text-sm font-light">
            {users?.map((user) => (
              <tr key={user.id} className="border-b border-gray-200 hover:bg-gray-100">
                <td className="py-3 px-6 text-left whitespace-nowrap">{user.id}</td>
                <td className="py-3 px-6 text-left">{user.email}</td>
                <td className="py-3 px-6 text-center">{user.role}</td>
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
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
