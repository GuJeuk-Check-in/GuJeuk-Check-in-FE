import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { updateUsageHistory, type UpdateUsageHistoryRequest } from '@entities/usage';

interface UpdateUsageHistoryVariables {
  readonly id: number;
  readonly payload: UpdateUsageHistoryRequest;
}

export const useUpdateUsageHistory = () => {
  const queryClient = useQueryClient();

  return useMutation<void, AxiosError<{ message?: string }>, UpdateUsageHistoryVariables>({
    mutationFn: ({ id, payload }) => updateUsageHistory(id, payload),
    onSuccess: async (_data, { id, payload }) => {
      const detailQueryKey = ['usageHistoryDetail', id];

      await queryClient.cancelQueries({ queryKey: detailQueryKey, exact: true });
      queryClient.setQueryData(detailQueryKey, payload);
      queryClient.invalidateQueries({ queryKey: ['usageHistory'] });
      queryClient.invalidateQueries({ queryKey: detailQueryKey });
    },
  });
};
