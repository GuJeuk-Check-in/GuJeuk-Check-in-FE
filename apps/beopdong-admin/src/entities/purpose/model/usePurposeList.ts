import { useQuery } from '@tanstack/react-query';
import type { AxiosError } from 'axios';

import { getPurposeList } from '../api/purpose.api';
import type { Purpose } from '../ui/PurposeCard';
import type { PurposeListItem, PurposeListResponse } from './types';

const PURPOSE_LIST_QUERY_KEY = ['purposeList'];
const PURPOSE_LIST_STALE_TIME_MS = 1000 * 60 * 5;

const toPurpose = ({ id, purposeName, locked }: PurposeListItem): Purpose => ({
  id,
  purpose: purposeName,
  isLocked: locked === true,
});

const toPurposes = ({ purposes }: PurposeListResponse): readonly Purpose[] => purposes.map(toPurpose);

const EMPTY_SEATS: readonly number[] = [];

const toDisabledSeats = ({ disabled }: PurposeListResponse): readonly number[] => disabled ?? EMPTY_SEATS;

export const useDisabledSeats = () => {
  const { data, isError, isFetching, refetch } = useQuery<PurposeListResponse, AxiosError<{ message?: string }>, readonly number[]>({
    queryKey: PURPOSE_LIST_QUERY_KEY,
    queryFn: getPurposeList,
    select: toDisabledSeats,
    retry: false,
    staleTime: PURPOSE_LIST_STALE_TIME_MS,
  });

  return {
    disabledSeats: data,
    isError: isError && data === undefined,
    isFetching,
    refetch,
  };
};

export const usePurposeList = (refetchInterval?: number) => {
  return useQuery<PurposeListResponse, AxiosError<{ message?: string }>, readonly Purpose[]>({
    queryKey: PURPOSE_LIST_QUERY_KEY,
    queryFn: getPurposeList,
    select: toPurposes,
    retry: false,
    staleTime: PURPOSE_LIST_STALE_TIME_MS,
    refetchInterval,
  });
};
