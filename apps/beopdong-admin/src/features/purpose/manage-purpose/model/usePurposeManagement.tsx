import { useModal } from '@center/ui/modal';
import { openInputCheckNotice } from '@shared/lib/openInputCheckNotice';
import { useConfirmModal } from '@shared/lib/useConfirmModal';
import { useQueuedModal } from '@shared/lib/useQueuedModal';
import { getApiErrorMessage } from '@shared/lib/getApiErrorMessage';
import type { Purpose } from '@entities/purpose';
import { useCreatePurpose } from '@features/purpose/create-purpose';
import { useUpdatePurpose } from '@features/purpose/update-purpose';
import { useDeletePurpose } from '@features/purpose/delete-purpose';
import { useReorderPurpose } from '@features/purpose/movement-purpose';
import { openFailureNotice } from '@shared/lib/openFailureNotice';
import { isDuplicateNameError, openDuplicateNameNotice } from './openDuplicateNameNotice';

export const usePurposeManagement = (initialPurposes?: readonly Purpose[]) => {
  const modal = useModal();
  const baseFailureModal = useModal();
  const { mutate: createMutate, isPending: isCreating } = useCreatePurpose();
  const { mutate: updateMutate, isPending: isUpdating } = useUpdatePurpose();
  const { mutate: deleteMutate, isPending: isDeleting } = useDeletePurpose();
  const { confirmModal, openConfirm } = useConfirmModal();
  const failureModal = useQueuedModal(baseFailureModal, [confirmModal.isOpen, modal.isOpen]);
  const sortable = useReorderPurpose(initialPurposes, failureModal);

  const handleCreate = (label: string): boolean => {
    const purposeName = label.trim();
    if (!purposeName) {
      openInputCheckNotice(modal, '이용대장 이름을 입력해주세요.');
      return false;
    }
    if (isCreating) return false;

    createMutate(
      { purposeName },
      {
        onError: (error) => {
          if (isDuplicateNameError(error)) {
            openDuplicateNameNotice(failureModal, '추가');
            return;
          }

          openFailureNotice(failureModal, {
            title: '이용대장 추가에 실패했습니다',
            subtitle: getApiErrorMessage(error, '이용대장으로 돌아가 다시 추가해주세요'),
            confirmLabel: '이용대장으로',
          });
        },
      },
    );
    return true;
  };

  const handleUpdate = (purpose: Purpose, label: string): boolean => {
    if (purpose.isLocked || isUpdating) return false;

    updateMutate(
      { purposeId: purpose.id, purposeName: label },
      {
        onError: (error) => {
          if (isDuplicateNameError(error)) {
            openDuplicateNameNotice(failureModal, '수정');
            return;
          }

          openFailureNotice(failureModal, {
            title: '수정에 실패했습니다',
            subtitle: getApiErrorMessage(error, '이용대장으로 돌아가 다시 수정해주세요'),
            confirmLabel: '이용대장으로',
          });
        },
      },
    );
    return true;
  };

  const handleDelete = (purpose: Purpose) => {
    if (purpose.isLocked || isDeleting) return;
    openConfirm({
      title: '이 이용대장을 삭제하시겠습니까?',
      subtitle: purpose.purpose,
      onConfirm: () => {
        deleteMutate(purpose.id, {
          onError: (error) => {
            openFailureNotice(failureModal, {
              title: '이용대장 삭제에 실패했습니다',
              subtitle: getApiErrorMessage(error, '이용대장으로 돌아가 다시 삭제해주세요'),
              confirmLabel: '이용대장으로',
            });
          },
        });
      },
    });
  };

  return { ...sortable, isDeleting, modal, failureModal, confirmModal, handleCreate, handleUpdate, handleDelete };
};
