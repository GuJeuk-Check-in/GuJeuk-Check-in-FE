import { useInfiniteQuery } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { getUsageHistory } from '../api/usage.api';
import type { UsageHistoryItem, UsageHistoryListResponse } from './types';

export const useUsageHistory = (purpose?: number) =>
  useInfiniteQuery<UsageHistoryListResponse, AxiosError<{ message?: string }>, UsageHistoryItem[], unknown[], number>({
    queryKey: ['usageHistory', purpose ?? 'all'],
    queryFn: ({ pageParam }) => getUsageHistory({ page: pageParam, purpose }),
    initialPageParam: 0,
    getNextPageParam: ({ last, pageable }) => (last ? undefined : pageable.pageNumber + 1),
    select: ({ pages }) => pages.flatMap(({ content }) => content),
    retry: false,
  });
