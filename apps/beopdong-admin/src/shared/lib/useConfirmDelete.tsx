import { useRef, useState } from 'react';
import { useModal } from '@center/ui/modal';
import { LuCircleAlert } from 'react-icons/lu';
import { getApiErrorMessage } from './getApiErrorMessage';
import { isNotFoundError } from './isNotFoundError';
import { openApiPendingNotice } from './openApiPendingNotice';
import { useConfirmModal } from './useConfirmModal';
import { openFailureNotice } from './openFailureNotice';
import { isBadRequestError, openBadRequestNotice } from './openBadRequestNotice';

interface DeleteTarget {
  readonly name: string | null;
}

interface ConfirmDeleteMessages<T extends DeleteTarget> {
  readonly title: string | ((name: string) => string);
  readonly subtitle: string | ((target: T) => string);
  readonly pendingSubtitle: string;
}

interface ConfirmDeleteOptions<T extends DeleteTarget> {
  readonly onDelete?: (target: T) => Promise<void>;
  readonly alreadyDeleted?: { readonly title: string; readonly subtitle: string; readonly confirmLabel: string; readonly onConfirm: () => void };
  readonly handlesBadRequest?: boolean;
}

export const useConfirmDelete = <T extends DeleteTarget = DeleteTarget>(
  { title, subtitle, pendingSubtitle }: ConfirmDeleteMessages<T>,
  { onDelete, alreadyDeleted, handlesBadRequest = false }: ConfirmDeleteOptions<T> = {},
) => {
  const modal = useModal();
  const { confirmModal, openConfirm } = useConfirmModal();
  const [isDeleting, setIsDeleting] = useState(false);
  const inFlight = useRef(false);

  const runDelete = async (target: T) => {
    if (!onDelete) {
      openApiPendingNotice(modal, '삭제', pendingSubtitle);
      return;
    }
    inFlight.current = true;
    setIsDeleting(true);
    try {
      await onDelete(target);
    } catch (error) {
      if (alreadyDeleted && isNotFoundError(error)) {
        openConfirm({ icon: <LuCircleAlert />, showCancel: false, ...alreadyDeleted });
        return;
      }
      if (handlesBadRequest && isBadRequestError(error)) {
        openBadRequestNotice(modal, error);
        return;
      }
      openFailureNotice(modal, {
        title: '삭제에 실패하였습니다',
        subtitle: getApiErrorMessage(error, '목록으로 돌아가 다시 시도해주세요'),
        confirmLabel: '목록으로',
      });
    } finally {
      inFlight.current = false;
      setIsDeleting(false);
    }
  };

  const handleDelete = (target: T) => {
    if (inFlight.current) return;
    openConfirm({
      title: typeof title === 'function' ? title(target.name ?? '') : title,
      subtitle: typeof subtitle === 'function' ? subtitle(target) : subtitle,
      onConfirm: () => void runDelete(target),
    });
  };

  return { modal, confirmModal, isDeleting, handleDelete };
};
