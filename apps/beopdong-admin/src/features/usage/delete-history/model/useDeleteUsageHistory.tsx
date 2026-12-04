import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { useConfirmDelete } from '@shared/lib/useConfirmDelete';
import { deleteUsageHistory, type UsageHistoryRecord } from '@entities/usage';

const MESSAGES = {
  title: (name: string) => `정말 ${name}님의 이용 기록을 삭제하시겠나요?`,
  subtitle: '삭제된 기록은 복구할 수 없습니다.',
  pendingSubtitle: '이용 기록 삭제 API 연결 전입니다.',
};

export const useDeleteUsageHistory = () => {
  const queryClient = useQueryClient();

  const { mutateAsync } = useMutation<void, AxiosError<{ message?: string }>, number>({
    mutationFn: deleteUsageHistory,
    onSuccess: (_, usageId) => {
      queryClient.removeQueries({ queryKey: ['usageHistoryDetail', usageId] });
      return queryClient.invalidateQueries({ queryKey: ['usageHistory'] });
    },
  });

  return useConfirmDelete<UsageHistoryRecord>(MESSAGES, {
    onDelete: (record) => mutateAsync(record.id),
    handlesBadRequest: true,
  });
};
