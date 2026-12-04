import { useCallback } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { checkOutVisit, deleteVisit, getVisits, toVisitSummary, type UserVisitSummary } from '@entities/log';
import { usePurposeOptions } from '@entities/purpose';

interface ServerError {
  message?: string;
}

export const useUserVisitList = (page: number) => {
  const {
    options,
    isLoading: isPurposeLoading,
    isError: isPurposeError,
    error: purposeError,
    errorUpdatedAt: purposeErrorUpdatedAt,
    refetch: refetchPurposes,
  } = usePurposeOptions();
  const select = useCallback(
    (response: Awaited<ReturnType<typeof getVisits>>) => ({
      visits: response.content.map((dto) => toVisitSummary(dto, options)),
      totalPages: response.totalPages,
    }),
    [options]
  );

  const query = useQuery({
    queryKey: ['visitList', page],
    queryFn: () => getVisits(page),
    select,
    enabled: !isPurposeLoading,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  });

  const refetch = async () => {
    if (isPurposeError) await refetchPurposes();
    return query.refetch();
  };

  return {
    ...query,
    data: isPurposeError && options.length === 0 ? undefined : query.data,
    refetch,
    isError: query.isError || isPurposeError,
    error: isPurposeError ? purposeError : query.error,
    errorUpdatedAt: Math.max(query.errorUpdatedAt, purposeErrorUpdatedAt),
    isLoading: query.isLoading || query.isPlaceholderData || isPurposeLoading,
  };
};

export const useDeleteVisitMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<void, AxiosError<ServerError>, UserVisitSummary>({
    mutationFn: (visit) => deleteVisit(visit.id),
    onSuccess: (_, visit) => {
      queryClient.removeQueries({ queryKey: ['visitDetail', visit.id] });
      return queryClient.invalidateQueries({ queryKey: ['visitList'] });
    },
  });
};

export const useCheckOutVisitMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<void, AxiosError<ServerError>, UserVisitSummary>({
    mutationFn: (visit) => checkOutVisit(visit.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['visitList'] }),
  });
};
