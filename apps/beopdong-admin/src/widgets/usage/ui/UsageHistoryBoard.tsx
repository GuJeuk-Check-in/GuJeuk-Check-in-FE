import { UsageHistoryCard, UsageHistoryCardSkeleton } from '@entities/usage';
import type { UsageHistoryRecord } from '@entities/usage';
import { adminTokens } from '@center/tokens';
import { ListLoadingView, LoadingDots, PageTitle, SkeletonCard } from '@shared/ui';
import { EmptyView } from '@center/ui/feedback';
import styled from '@emotion/styled';
import { FaCheck } from 'react-icons/fa6';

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

const ALL = '전체';
const FILTER_PLACEHOLDER_COUNT = 4;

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

  return (
    <Container>
      <Title>종료된 이용대장 기록</Title>
      {isPurposeLoading ? (
        <FilterSkeletonList role="status" aria-label="이용 목적을 불러오는 중">
          {Array.from({ length: FILTER_PLACEHOLDER_COUNT }, (_, index) => (
            <SkeletonCard key={index}>
              <FilterChip type="button" $active={false}>
                <span>{ALL}</span>
              </FilterChip>
            </SkeletonCard>
          ))}
        </FilterSkeletonList>
      ) : (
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
      )}
      {isLoading ? (
        <ListLoadingView skeleton={<UsageHistoryCardSkeleton />} gap="20px" />
      ) : hasLoadError ? null : records.length > 0 ? (
        <List aria-label="종료된 이용대장 목록">
          {records.map((record) => (
            <li key={record.id}>
              <UsageHistoryCard record={record} onDelete={() => onDelete(record)} />
            </li>
          ))}
        </List>
      ) : (
        <Empty title="종료된 이용대장이 없습니다" hint="이용 대장을 이용해주세요" />
      )}
      {hasMore && !isLoading && !hasLoadError && (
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

const FilterSkeletonList = styled(FilterList)`
  @media (max-width: 640px) {
    > * {
      flex: 1 1 40%;
    }

    button {
      width: 100%;
    }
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
