import { useQuery } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { getUsageHistoryDetail } from '../api/usage.api';
import { toUsageHistoryDetail } from '../lib/toUsageHistoryDetail';
import type { UsageHistoryDetail, UsageHistoryDetailResponse } from './types';

export const useUsageHistoryDetail = (usageId: number) =>
  useQuery<UsageHistoryDetailResponse, AxiosError<{ message?: string }>, UsageHistoryDetail>({
    queryKey: ['usageHistoryDetail', usageId],
    queryFn: () => getUsageHistoryDetail(usageId),
    select: toUsageHistoryDetail,
    enabled: Number.isInteger(usageId),
    retry: false,
  });
