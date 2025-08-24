import { api } from '@/shared/api';
import { usersSchema, userSchema, type User } from '@/shared/api/schemas/user';

export const getUsers = async () => {
  const { data } = await api.get('/users');
  return usersSchema.parse(data);
};

export const createUser = async (user: Omit<User, 'id'>) => {
  const { data } = await api.post('/users', user);
  return userSchema.parse(data);
};

export const updateUser = async (user: User) => {
  const { data } = await api.put(`/users/${user.id}`, user);
  return userSchema.parse(data);
};

export const deleteUser = async (id: number) => {
  await api.delete(`/users/${id}`);
};
