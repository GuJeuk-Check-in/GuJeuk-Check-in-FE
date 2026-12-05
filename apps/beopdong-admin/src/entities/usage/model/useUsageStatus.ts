import { useQuery } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { getUsageStatus } from '../api/usage.api';
import type { UsageStatus, UsageStatusResponse } from './types';

export const useUsageStatus = (refetchInterval = 30_000) =>
  useQuery<UsageStatusResponse, AxiosError<{ message?: string }>, UsageStatus>({
    queryKey: ['usageStatus'],
    queryFn: getUsageStatus,
    select: ({ usageStatus }) => usageStatus,
    retry: false,
    refetchInterval,
  });
