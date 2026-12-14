import styled from '@emotion/styled';
import { isAxiosError } from 'axios';
import { useRef, useState } from 'react';

import { UserVisitCard, UserVisitCardSkeleton, getVisitDisplayName, isCheckOutOpen, type UserVisitSummary } from '@entities/log';
import { isBadRequestError, openBadRequestNotice } from '@shared/lib/openBadRequestNotice';
import { isNotFoundError } from '@shared/lib/isNotFoundError';
import { openFailureNotice } from '@shared/lib/openFailureNotice';
import { useConfirmDelete } from '@shared/lib/useConfirmDelete';
import { useConfirmModal } from '@shared/lib/useConfirmModal';
import { useInfiniteScroll } from '@shared/lib/useInfiniteScroll';
import { useNow } from '@shared/lib/useNow';

import { EmptyView } from '@center/ui/feedback';
import { formatDateKoreanPadded } from '@center/ui/form';
import { ListLoadingView, NextPageLoading, PageTitle } from '@shared/ui';
import { ConfirmModal } from '@shared/ui/ConfirmModal';
import { LoadFailureModal } from '@shared/ui/LoadFailureModal';
import { NoticeModal } from '@shared/ui/NoticeModal';

interface UserVisitListFeatureProps {
  visits?: readonly UserVisitSummary[];
  isLoading?: boolean;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  isFetchNextPageError?: boolean;
  isRefreshing?: boolean;
  onLoadMore?: () => void;
  isError?: boolean;
  error?: unknown;
  failedAt?: number;
  onRetry?: () => void;
  onDelete: (visit: UserVisitSummary) => Promise<void>;
  onCheckOut?: (visit: UserVisitSummary) => Promise<void>;
}

const DELETE_MESSAGES = {
  title: '이 방명록을 삭제하시겠습니까?',
  subtitle: (visit: UserVisitSummary) =>
    [getVisitDisplayName(visit), formatDateKoreanPadded(visit.visitDate), visit.purposes.join(', ')].join(' · '),
};

const CHECK_OUT_REFRESH_INTERVAL_MS = 60 * 1000;
const CHECK_OUT_FAILURE_MESSAGE = '퇴실 처리하지 못했습니다. 잠시 후 다시 시도해주세요.';

const formatVisitSubtitle = (visit: UserVisitSummary) =>
  [getVisitDisplayName(visit), formatDateKoreanPadded(visit.visitDate), visit.purposes.join(', ')].join(' · ');

export const UserVisitListFeature = ({
  visits = [],
  isLoading = false,
  hasNextPage = false,
  isFetchingNextPage = false,
  isFetchNextPageError = false,
  isRefreshing = false,
  onLoadMore,
  isError = false,
  error,
  failedAt = 0,
  onRetry,
  onDelete,
  onCheckOut,
}: UserVisitListFeatureProps) => {
  const { modal, confirmModal, isDeleting, handleDelete } = useConfirmDelete<UserVisitSummary>(DELETE_MESSAGES, {
    onDelete,
    alreadyDeleted: {
      title: '이미 삭제된 방명록입니다',
      subtitle: '목록으로 돌아가 최신 기록을 확인해주세요',
      confirmLabel: '목록으로',
      onConfirm: () => onRetry?.(),
    },
    handlesBadRequest: true,
  });
  const { confirmModal: checkOutModal, openConfirm: openCheckOutConfirm } = useConfirmModal();
  const now = useNow(CHECK_OUT_REFRESH_INTERVAL_MS);

  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const loadMoreRef = useInfiniteScroll(hasNextPage && !isFetchingNextPage && !isRefreshing && !isError, onLoadMore);

  const checkOutInFlight = useRef(false);

  const runCheckOut = async (visit: UserVisitSummary) => {
    if (!onCheckOut) return;

    checkOutInFlight.current = true;
    setIsCheckingOut(true);

    try {
      await onCheckOut(visit);
    } catch (error) {
      if (isBadRequestError(error)) {
        openBadRequestNotice(modal, error);
        return;
      }

      openFailureNotice(modal, {
        title: '퇴실에 실패했습니다.',
        subtitle: (isAxiosError<{ message?: string }>(error) && error.response?.data?.message) || CHECK_OUT_FAILURE_MESSAGE,
        onConfirm: () => {
          if (isNotFoundError(error)) onRetry?.();
        },
      });
    } finally {
      checkOutInFlight.current = false;
      setIsCheckingOut(false);
    }
  };

  const handleCheckOut = (visit: UserVisitSummary) => {
    if (checkOutInFlight.current) return;

    openCheckOutConfirm({
      title: '이 사용자를 퇴실하시겠습니까?',
      subtitle: formatVisitSubtitle(visit),
      onConfirm: () => void runCheckOut(visit),
    });
  };

  return (
    <Container>
      <Title isLoading={isLoading}>방명록 조회</Title>
      {!isLoading && visits.length > 0 ? (
        <List aria-label="방명록 목록">
          {visits.map((visit) => (
            <li key={visit.id}>
              <UserVisitCard
                visit={visit}
                isDeleting={isDeleting}
                onDelete={() => handleDelete(visit)}
                isCheckingOut={isCheckingOut}
                onCheckOut={
                  onCheckOut && isCheckOutOpen(visit.checkOutWindow, now)
                    ? () => handleCheckOut(visit)
                    : undefined
                }
              />
            </li>
          ))}
        </List>
      ) : (
        !isLoading && !isError && <Empty title="현재 추가된 방명록이 없습니다" hint="방명록을 추가해주세요" />
      )}
      {isFetchingNextPage && <NextPageLoading skeleton={<UserVisitCardSkeleton />} label="방명록 더 불러오는 중" />}
      <div ref={loadMoreRef} aria-hidden="true" />
      {isLoading && <ListLoadingView skeleton={<UserVisitCardSkeleton />} gap="1.5rem" />}
      <LoadFailureModal
        title="방명록을 불러오지 못했어요"
        isError={isError}
        isNextPage={isFetchNextPageError}
        error={error}
        failedAt={failedAt}
        onRetry={() => (isFetchNextPageError ? onLoadMore?.() : onRetry?.())}
        blockers={[confirmModal.isOpen, checkOutModal.isOpen, modal.isOpen]}
      />
      <NoticeModal isOpen={modal.isOpen} config={modal.config} onClose={modal.closeModal} />
      <ConfirmModal isOpen={confirmModal.isOpen} config={confirmModal.config} onClose={confirmModal.closeModal} />
      <ConfirmModal isOpen={checkOutModal.isOpen} config={checkOutModal.config} onClose={checkOutModal.closeModal} />
    </Container>
  );
};

const Container = styled.section`
  flex: 1;
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
`;

const Title = styled(PageTitle)`
  width: min(100%, 80rem);
  margin: 0 auto 2rem;
`;

const List = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Empty = styled(EmptyView)`
  padding-bottom: 5rem;
`;
