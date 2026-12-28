import { useInfiniteQuery } from '@tanstack/react-query';
import { getUserList } from '../api/user.api';

export const userListQueryKey = ['userList'] as const;

export const useUserList = () => useInfiniteQuery({
  queryKey: userListQueryKey,
  queryFn: ({ pageParam, signal }) => getUserList(pageParam, signal),
  initialPageParam: 0,
  getNextPageParam: ({ slice }) => (slice.last ? undefined : slice.number + 1),
  retry: false,
  staleTime: 1000 * 60 * 5,
});
