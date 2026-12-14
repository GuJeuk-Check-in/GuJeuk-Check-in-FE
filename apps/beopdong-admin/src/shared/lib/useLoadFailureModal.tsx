import { useEffect, useRef } from 'react';
import { LuCircleAlert } from 'react-icons/lu';

import { getApiErrorMessage } from './getApiErrorMessage';
import { isNotFoundError } from './isNotFoundError';
import { isServerError } from './isServerError';
import { useConfirmModal } from './useConfirmModal';
import { useIsOnline } from './useIsOnline';

interface NotFoundNotice {
  readonly title: string;
  readonly subtitle: string;
  readonly confirmLabel: string;
  readonly onConfirm: () => void;
}

export interface LoadFailureModalOptions {
  readonly title: string;
  readonly isError: boolean;
  readonly isNextPage?: boolean;
  readonly error?: unknown;
  readonly failedAt: number;
  readonly onRetry?: () => void;
  readonly onBack?: () => void;
  readonly notFound?: NotFoundNotice;
  readonly blockers?: readonly boolean[];
}

const RETRY_LABEL = '다시하기';
const BACK_LABEL = '이전 페이지로';
const SERVER_ERROR_TITLE = '서버가 점검 중입니다';
const SERVER_ERROR_SUBTITLE = '점검이 끝나고 이용해주세요';
const NEXT_PAGE_TITLE = '연결 시간이 초과되었습니다';
const NEXT_PAGE_SUBTITLE = '네트워크 상태를 확인한 후 다시 시도해 주세요';
const SUBTITLE = '연결을 확인한 뒤 다시 시도해주세요.';
const BACK_SUBTITLE = '이전 페이지로 돌아가 다시 시도해주세요.';

export const useLoadFailureModal = ({
  title,
  isError,
  isNextPage = false,
  error,
  failedAt,
  onRetry,
  onBack,
  notFound,
  blockers = [],
}: LoadFailureModalOptions) => {
  const { confirmModal, openConfirm } = useConfirmModal();
  const { closeModal } = confirmModal;
  const isOnline = useIsOnline();

  const latest = useRef({ title, isNextPage, error, onRetry, onBack, notFound, openConfirm, closeModal });
  const isBlocked = blockers.some(Boolean);
  const blockedRef = useRef(isBlocked);
  const pending = useRef(false);
  const failedOffline = useRef(false);

  latest.current = { title, isNextPage, error, onRetry, onBack, notFound, openConfirm, closeModal };
  blockedRef.current = isBlocked;

  const show = () => {
    const current = latest.current;
    if (current.notFound && isNotFoundError(current.error)) {
      current.openConfirm({ icon: <LuCircleAlert />, showCancel: false, ...current.notFound });
      return;
    }

    if (isServerError(current.error)) {
      current.openConfirm({
        icon: <LuCircleAlert />,
        title: SERVER_ERROR_TITLE,
        subtitle: SERVER_ERROR_SUBTITLE,
        showCancel: false,
        confirmLabel: RETRY_LABEL,
        onConfirm: () => current.onRetry?.(),
      });
      return;
    }

    if (current.isNextPage) {
      current.openConfirm({
        icon: <LuCircleAlert />,
        title: NEXT_PAGE_TITLE,
        subtitle: NEXT_PAGE_SUBTITLE,
        showCancel: false,
        confirmLabel: RETRY_LABEL,
        onConfirm: () => current.onRetry?.(),
      });
      return;
    }

    current.openConfirm({
      icon: <LuCircleAlert />,
      title: current.title,
      subtitle: getApiErrorMessage(current.error, current.onBack ? BACK_SUBTITLE : SUBTITLE),
      showCancel: false,
      confirmLabel: current.onBack ? BACK_LABEL : RETRY_LABEL,
      onConfirm: () => (current.onBack ?? current.onRetry)?.(),
    });
  };

  useEffect(() => {
    if (!isError) {
      pending.current = false;
      failedOffline.current = false;
      latest.current.closeModal();
      return;
    }
    if (!navigator.onLine) {
      failedOffline.current = true;
      latest.current.closeModal();
      return;
    }
    if (blockedRef.current) {
      pending.current = true;
      return;
    }
    show();
  }, [isError, failedAt]);

  useEffect(() => {
    if (!isOnline || !failedOffline.current) return;
    failedOffline.current = false;

    const { onRetry } = latest.current;
    if (onRetry) {
      onRetry();
      return;
    }
    show();
  }, [isOnline]);

  useEffect(() => {
    if (isBlocked || !pending.current) return;
    pending.current = false;
    show();
  }, [isBlocked]);

  return confirmModal;
};
