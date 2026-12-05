import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { useModal } from '@center/ui/modal';
import { useConfirmModal } from '@shared/lib/useConfirmModal';
import { endUsageEarly, type UsageRecord } from '@entities/usage';
import { openFailureNotice } from '@shared/lib/openFailureNotice';
import { getApiErrorMessage } from '@shared/lib/getApiErrorMessage';

export const useEndEarlyUsage = () => {
  const modal = useModal();
  const queryClient = useQueryClient();
  const { confirmModal, openConfirm } = useConfirmModal();

  const { mutate, isPending } = useMutation<void, AxiosError<{ message?: string }>, number>({
    mutationFn: endUsageEarly,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['usageStatus'] }),
    onError: (error) => {
      openFailureNotice(modal, {
        title: '조기 종료에 실패했습니다',
        subtitle: getApiErrorMessage(error, '목록으로 돌아가 다시 시도해주세요'),
        confirmLabel: '목록으로',
        onConfirm: () => void queryClient.invalidateQueries({ queryKey: ['usageStatus'] }),
      });
    },
  });

  const handleEndEarly = (record: UsageRecord) => {
    if (isPending) return;
    openConfirm({
      title: '이 이용대장을 조기 종료하시겠습니까?',
      subtitle: `${record.name} · ${record.purposeName} · ${record.detail}`,
      onConfirm: () => mutate(record.id),
    });
  };

  return { modal, confirmModal, handleEndEarly };
};
