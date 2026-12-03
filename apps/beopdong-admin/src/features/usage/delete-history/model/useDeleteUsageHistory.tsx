import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { MdErrorOutline } from 'react-icons/md';
import { useModal } from '@center/ui/modal';
import { useConfirmModal } from '@shared/lib/useConfirmModal';
import { deleteUsageHistory, type UsageHistoryRecord } from '@entities/usage';

export const useDeleteUsageHistory = () => {
  const modal = useModal();
  const queryClient = useQueryClient();
  const { confirmModal, openConfirm } = useConfirmModal();

  const { mutate, isPending } = useMutation<void, AxiosError<{ message?: string }>, number>({
    mutationFn: deleteUsageHistory,
    onSuccess: (_, usageId) => {
      queryClient.removeQueries({ queryKey: ['usageHistoryDetail', usageId] });
      return queryClient.invalidateQueries({ queryKey: ['usageHistory'] });
    },
    onError: () => {
      modal.openModal({
        icon: <MdErrorOutline />,
        title: '삭제에 실패했습니다',
        subtitle: '이용 기록을 삭제하지 못했습니다. 잠시 후 다시 시도해주세요.',
        buttons: [{ label: '확인', onClick: modal.closeModal }],
      });
    },
  });

  const handleDelete = (record: UsageHistoryRecord) => {
    if (isPending) return;
    openConfirm({
      title: `정말 ${record.name}님의 이용 기록을 삭제하시겠나요?`,
      subtitle: '삭제된 기록은 복구할 수 없습니다.',
      onConfirm: () => mutate(record.id),
    });
  };

  return { modal, confirmModal, handleDelete };
};
