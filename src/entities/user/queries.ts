import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLoggingMutation } from '@/shared/lib/useLoggingMutation';
import { getUsers, createUser, updateUser, deleteUser } from './api';
import type { User } from '@/shared/api/schemas/user';

export const usersQueryOptions = {
  queryKey: ['users'],
  queryFn: getUsers,
};

export const useUsersQuery = () => useQuery(usersQueryOptions);

export const useCreateUserMutation = () => {
  const queryClient = useQueryClient();
  return useLoggingMutation({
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
  }, { action: 'create', entity: 'user' });
};

export const useUpdateUserMutation = () => {
  const queryClient = useQueryClient();
  return useLoggingMutation({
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
  }, { action: 'update', entity: 'user' });
};

export const useDeleteUserMutation = () => {
  const queryClient = useQueryClient();
  return useLoggingMutation({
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
  }, { action: 'delete', entity: 'user' });
};
