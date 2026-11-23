import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { MdErrorOutline } from 'react-icons/md';
import { useModal } from '@center/ui/modal';
import { useConfirmModal } from '@shared/lib/useConfirmModal';
import { endUsageEarly, type UsageRecord } from '@entities/usage';

export const useEndEarlyUsage = () => {
  const modal = useModal();
  const queryClient = useQueryClient();
  const { confirmModal, openConfirm } = useConfirmModal();

  const { mutate, isPending } = useMutation<void, AxiosError<{ message?: string }>, number>({
    mutationFn: endUsageEarly,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['usageStatus'] });
    },
    onError: () => {
      modal.openModal({
        icon: <MdErrorOutline />,
        title: '조기 종료에 실패했습니다',
        subtitle: '이용대장을 종료하지 못했습니다. 잠시 후 다시 시도해주세요.',
        buttons: [{ label: '확인', onClick: modal.closeModal }],
      });
    },
  });

  const handleEndEarly = (record: UsageRecord) => {
    if (isPending) return;
    openConfirm({
      title: '이 이용대장을 조기 종료할까요?',
      subtitle: `${record.name} · ${record.purposeName} · ${record.detail}`,
      onConfirm: () => mutate(record.id),
    });
  };

  return { modal, confirmModal, handleEndEarly };
};
