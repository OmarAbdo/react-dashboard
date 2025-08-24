import { queryClient } from '@/main';
import { getUsers } from '@/entities/user/api';

export const usersLoader = () => {
  return queryClient.ensureQueryData({
    queryKey: ['users'],
    queryFn: getUsers,
  });
};
