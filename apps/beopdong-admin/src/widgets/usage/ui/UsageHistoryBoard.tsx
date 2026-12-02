import { UsageHistoryCard, UsageHistoryCardSkeleton } from '@entities/usage';
import type { UsageHistoryRecord } from '@entities/usage';
import { adminTokens } from '@center/tokens';
import { ListLoadingView, LoadingDots, PageTitle, RetryNotice } from '@shared/ui';
import { LoadErrorView } from '@center/ui/feedback';
import styled from '@emotion/styled';
import { FaCheck } from 'react-icons/fa6';
import { EmptyState } from './EmptyState';

interface PurposeFilter {
  id: number;
  name: string;
}

interface UsageHistoryBoardProps {
  records: readonly UsageHistoryRecord[];
  purposeFilters: readonly PurposeFilter[];
  selectedPurposeId: number | null;
  isPurposeLoading: boolean;
  hasPurposeError: boolean;
  isRetryingPurposes: boolean;
  onRetryPurposes: () => void;
  hasMore: boolean;
  isLoadingMore: boolean;
  isLoading: boolean;
  hasLoadError: boolean;
  hasRefreshError: boolean;
  hasLoadMoreError: boolean;
  isRefreshing: boolean;
  onRetry: () => void;
  onSelectPurpose: (purposeId: number | null) => void;
  onLoadMore: () => void;
  onDelete: (record: UsageHistoryRecord) => void;
}

const ALL = '전체';

export const UsageHistoryBoard = ({
  records,
  purposeFilters,
  selectedPurposeId,
  isPurposeLoading,
  hasPurposeError,
  isRetryingPurposes,
  onRetryPurposes,
  hasMore,
  isLoadingMore,
  isLoading,
  hasLoadError,
  hasRefreshError,
  hasLoadMoreError,
  isRefreshing,
  onRetry,
  onSelectPurpose,
  onLoadMore,
  onDelete,
}: UsageHistoryBoardProps) => {
  const filters = [{ id: null, name: ALL }, ...purposeFilters];

  return (
    <Container>
      <Title>종료된 이용대장 신청서</Title>
      <FilterList role="group" aria-label="이용 목적 필터">
        {filters.map(({ id, name }) => (
          <FilterChip
            key={id ?? ALL}
            type="button"
            aria-pressed={selectedPurposeId === id}
            $active={selectedPurposeId === id}
            onClick={() => onSelectPurpose(id)}
          >
            {selectedPurposeId === id && <FaCheck size="12px" aria-hidden="true" />}
            {name}
          </FilterChip>
        ))}
        {isPurposeLoading && (
          <FilterStatus role="status">
            이용 목적을 불러오는 중
            <LoadingDots />
          </FilterStatus>
        )}
      </FilterList>
      {hasPurposeError && (
        <TopNotice>
          <RetryNotice
            message={
              purposeFilters.length > 0
                ? '최신 이용 목적을 불러오지 못했습니다. 이전에 조회한 목적이 표시되고 있습니다.'
                : '이용 목적을 불러오지 못해 목적 이름과 필터를 표시할 수 없습니다.'
            }
            isRetrying={isRetryingPurposes}
            onRetry={onRetryPurposes}
          />
        </TopNotice>
      )}
      {hasRefreshError && (
        <TopNotice>
          <RetryNotice
            message="최신 목록을 불러오지 못했습니다. 이전에 조회한 목록이 표시되고 있습니다."
            isRetrying={isRefreshing}
            onRetry={onRetry}
          />
        </TopNotice>
      )}
      {isLoading ? (
        <ListLoadingView skeleton={<UsageHistoryCardSkeleton />} gap="20px" />
      ) : hasLoadError ? (
        <LoadErrorView title="목록을 불러올 수 없습니다" retryLabel="다시 조회하기" onRetry={onRetry} />
      ) : records.length > 0 ? (
        <List aria-label="종료된 이용대장 목록">
          {records.map((record) => (
            <li key={record.id}>
              <UsageHistoryCard record={record} onDelete={() => onDelete(record)} />
            </li>
          ))}
        </List>
      ) : (
        <EmptyState role="status">종료된 이용대장 기록이 없습니다.</EmptyState>
      )}
      {hasLoadMoreError ? (
        <LoadMoreNotice>
          <RetryNotice
            message="다음 목록을 불러오지 못했습니다."
            isRetrying={isLoadingMore}
            onRetry={onLoadMore}
          />
        </LoadMoreNotice>
      ) : (
        hasMore && !hasRefreshError && (
          <MoreButton type="button" onClick={onLoadMore} disabled={isLoadingMore || isRefreshing}>
            {isLoadingMore ? (
              <>
                불러오는 중
                <LoadingDots />
              </>
            ) : (
              '더보기'
            )}
          </MoreButton>
        )
      )}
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
  width: min(100%, 1280px);
  margin: 0 auto 24px;
`;

const FilterList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  width: min(100%, 1280px);
  margin: 0 auto 32px;
`;

const FilterStatus = styled.span`
  align-self: center;
  color: ${({ theme }) => adminTokens(theme).colors.text};
  font-size: 16px;
`;

const FilterChip = styled.button<{ $active: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 180px;
  height: 48px;
  padding: 0 24px;
  box-sizing: border-box;
  border: 1px solid ${({ theme }) => adminTokens(theme).colors.cardBorder};
  border-radius: 32px;
  background: ${({ theme }) => adminTokens(theme).colors.white};
  color: ${({ theme, $active }) => $active
    ? adminTokens(theme).colors.primaryDark
    : adminTokens(theme).colors.secondaryText};
  font-size: 16px;
  font-weight: ${({ $active }) => ($active ? 700 : 500)};
  cursor: pointer;

  &:focus-visible {
    outline: 3px solid ${({ theme }) => adminTokens(theme).colors.primaryDark};
    outline-offset: 2px;
  }

  @media (max-width: 640px) {
    min-width: 0;
    flex: 1 1 auto;
  }
`;

const TopNotice = styled.div`
  margin-bottom: 20px;
`;

const LoadMoreNotice = styled.div`
  margin-top: 32px;
`;

const List = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const MoreButton = styled.button`
  display: block;
  min-width: 180px;
  height: 48px;
  margin: 32px auto 0;
  border: 1px solid ${({ theme }) => adminTokens(theme).colors.cardBorder};
  border-radius: 32px;
  background: ${({ theme }) => adminTokens(theme).colors.white};
  color: ${({ theme }) => adminTokens(theme).colors.primaryDark};
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;

  &:disabled {
    cursor: default;
    opacity: 0.6;
  }
`;
