import { queryClient } from '@/shared/api/queryClient';
import { usersQueryOptions } from '@/entities/user/queries';

export const usersLoader = () => {
  return queryClient.ensureQueryData(usersQueryOptions);
};
