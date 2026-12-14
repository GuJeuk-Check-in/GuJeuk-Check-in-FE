import styled from '@emotion/styled';
import { FaCheck } from 'react-icons/fa6';
import { adminTokens } from '@center/tokens';
import { EmptyView } from '@center/ui/feedback';

import { UsageHistoryCard, UsageHistoryCardSkeleton } from '@entities/usage';
import type { UsageHistoryRecord } from '@entities/usage';
import { useInfiniteScroll } from '@shared/lib/useInfiniteScroll';

import { ListLoadingView, NextPageLoading, PageTitle, Shimmer, SKELETON_COLORS } from '@shared/ui';

const ALL = '전체';
const FILTER_PLACEHOLDER_COUNT = 4;

interface PurposeFilter {
  id: number;
  name: string;
}

interface UsageHistoryBoardProps {
  records: readonly UsageHistoryRecord[];
  purposeFilters: readonly PurposeFilter[];
  selectedPurposeId: number | null;
  isPurposeLoading: boolean;
  hasMore: boolean;
  isLoadingMore: boolean;
  isLoading: boolean;
  hasLoadError: boolean;
  isRefreshing: boolean;
  onSelectPurpose: (purposeId: number | null) => void;
  onLoadMore: () => void;
  onDelete: (record: UsageHistoryRecord) => void;
}

export const UsageHistoryBoard = ({
  records,
  purposeFilters,
  selectedPurposeId,
  isPurposeLoading,
  hasMore,
  isLoadingMore,
  isLoading,
  hasLoadError,
  isRefreshing,
  onSelectPurpose,
  onLoadMore,
  onDelete,
}: UsageHistoryBoardProps) => {
  const filters = [{ id: null, name: ALL }, ...purposeFilters];
  const isFirstLoading = isPurposeLoading || (isLoading && selectedPurposeId === null);
  const canLoadMore = hasMore && !isLoading && !hasLoadError && !isLoadingMore && !isRefreshing;

  const loadMoreRef = useInfiniteScroll(canLoadMore, onLoadMore);

  const renderFilters = () => {
    if (isFirstLoading) {
      return (
        <FilterList role="status" aria-label="이용 목적을 불러오는 중">
          {Array.from({ length: FILTER_PLACEHOLDER_COUNT }, (_, index) => (
            <FilterChip key={index} as="span" $active={false}>
              <FilterShimmer />
            </FilterChip>
          ))}
        </FilterList>
      );
    }

    return (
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
      </FilterList>
    );
  };

  const renderRecords = () => {
    if (isLoading) return <ListLoadingView skeleton={<UsageHistoryCardSkeleton />} gap="20px" />;

    if (hasLoadError) return null;

    if (records.length === 0) return <Empty title="종료된 이용대장이 없습니다" hint="이용 대장을 이용해주세요" />;

    return (
      <List aria-label="종료된 이용대장 목록">
        {records.map((record) => (
          <li key={record.id}>
            <UsageHistoryCard record={record} onDelete={() => onDelete(record)} />
          </li>
        ))}
      </List>
    );
  };

  return (
    <Container>
      <Title isLoading={isFirstLoading}>종료된 이용대장 기록</Title>
      {renderFilters()}
      {renderRecords()}
      {isLoadingMore && (
        <NextPageLoading skeleton={<UsageHistoryCardSkeleton />} label="이용 기록 더 불러오는 중" gap="20px" />
      )}
      <div ref={loadMoreRef} aria-hidden="true" />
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

const FilterShimmer = styled(Shimmer)`
  width: 68px;
  height: 23px;

  span:first-of-type > & {
    background-color: ${SKELETON_COLORS.activeFilter};
  }
`;

const Empty = styled(EmptyView)`
  padding-bottom: 5rem;
`;

const List = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin: 0;
  padding: 0;
  list-style: none;
`;
