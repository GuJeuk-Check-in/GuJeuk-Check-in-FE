import { ConfirmModal } from '@shared/ui/ConfirmModal';
import { EmptyView } from '@center/ui/feedback';
import { adminTokens } from '@center/tokens';
import { formatDateKoreanPadded } from '@center/ui/form';
import { UserVisitCard, UserVisitCardSkeleton, getVisitDisplayName, type UserVisitSummary } from '@entities/log';
import styled from '@emotion/styled';
import { isAxiosError } from 'axios';
import { useRef, useState } from 'react';
import { useConfirmDelete } from '@shared/lib/useConfirmDelete';
import { LoadFailureModal } from '@shared/ui/LoadFailureModal';
import { useConfirmModal } from '@shared/lib/useConfirmModal';
import { useNow } from '@shared/lib/useNow';
import { isNotFoundError } from '@shared/lib/isNotFoundError';
import { isBadRequestError, openBadRequestNotice } from '@shared/lib/openBadRequestNotice';
import { ListLoadingView, PageTitle } from '@shared/ui';
import { openFailureNotice } from '@shared/lib/openFailureNotice';
import { NoticeModal } from '@shared/ui/NoticeModal';

interface UserVisitListFeatureProps {
  visits?: readonly UserVisitSummary[];
  isLoading?: boolean;
  isFetching?: boolean;
  isLast?: boolean;
  isError?: boolean;
  error?: unknown;
  failedAt?: number;
  onLoadMore?: () => void;
  onRetry?: () => void;
  onDelete?: (visit: UserVisitSummary) => Promise<void>;
  onCheckOut?: (visit: UserVisitSummary) => Promise<void>;
}

const DELETE_MESSAGES = {
  title: '이 방명록을 삭제하시겠습니까?',
  subtitle: (visit: UserVisitSummary) =>
    [getVisitDisplayName(visit), formatDateKoreanPadded(visit.visitDate), visit.purposes.join(', ')].join(' · '),
  pendingSubtitle: '현재 기록은 삭제되지 않았습니다.',
};

const CHECK_OUT_REFRESH_INTERVAL_MS = 60 * 1000;
const CHECK_OUT_FAILURE_MESSAGE = '퇴실 처리하지 못했습니다. 잠시 후 다시 시도해주세요.';

const formatVisitSubtitle = (visit: UserVisitSummary) =>
  [getVisitDisplayName(visit), formatDateKoreanPadded(visit.visitDate), visit.purposes.join(', ')].join(' · ');

export const UserVisitListFeature = ({
  visits = [],
  isLoading = false,
  isFetching = false,
  isLast = true,
  isError = false,
  error,
  failedAt = 0,
  onLoadMore,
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
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const checkOutInFlight = useRef(false);
  const now = useNow(CHECK_OUT_REFRESH_INTERVAL_MS);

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
      <Title>방명록 조회</Title>
      {visits.length > 0 ? (
        <List aria-label="방명록 목록">
          {visits.map((visit) => (
            <li key={visit.id}>
              <UserVisitCard
                visit={visit}
                isDeleting={isDeleting}
                onDelete={() => handleDelete(visit)}
                isCheckingOut={isCheckingOut}
                onCheckOut={
                  onCheckOut && visit.checkOutDeadline && now < visit.checkOutDeadline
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
      {isLoading && <ListLoadingView skeleton={<UserVisitCardSkeleton />} gap="1.5rem" />}
      {!isLoading && visits.length > 0 && !isLast && onLoadMore && (
        <MoreButton type="button" disabled={isFetching} onClick={onLoadMore}>
          더 보기
        </MoreButton>
      )}
      <LoadFailureModal
        title="방명록을 불러오지 못했어요"
        isError={isError}
        error={error}
        failedAt={failedAt}
        onRetry={() => onRetry?.()}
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

const MoreButton = styled.button`
  display: block;
  margin: 1.5rem auto 0;
  padding: 0.75rem 2rem;
  border: 0;
  border-radius: 1.5rem;
  background: ${({ theme }) => adminTokens(theme).colors.primaryDark};
  color: ${({ theme }) => adminTokens(theme).colors.white};
  font-size: 1.125rem;
  cursor: pointer;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
