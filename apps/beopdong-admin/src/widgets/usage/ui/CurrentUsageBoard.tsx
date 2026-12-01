import { UsageRecordCard } from '@entities/usage';
import type { UsageGroup, UsageRecord } from '@entities/usage';
import { LoadErrorView } from '@center/ui/feedback';
import styled from '@emotion/styled';
import { LoadingView, PageTitle } from '@shared/ui';
import { EmptyState } from './EmptyState';

interface CurrentUsageBoardProps {
  groups: readonly UsageGroup[];
  isLoading: boolean;
  hasLoadError: boolean;
  onRetry: () => void;
  onEndEarly: (record: UsageRecord) => void;
}

export const CurrentUsageBoard = ({
  groups,
  isLoading,
  hasLoadError,
  onRetry,
  onEndEarly,
}: CurrentUsageBoardProps) => {
  const activeGroups = groups.filter(({ records }) => records.length > 0); // 빈 그룹만 걸러내기 위한 필터(API 연동 후에는 수정할 예정)
  const isEmpty = !isLoading && !hasLoadError && activeGroups.length === 0;

  return (
    <Container>
      <Title>현재 이용대장 사용 현황</Title>
      {isLoading && <LoadingView />}
      {hasLoadError && (
        <LoadErrorView title="사용 현황을 불러올 수 없습니다" retryLabel="다시 조회하기" onRetry={onRetry} />
      )}
      {isEmpty && <EmptyState role="status">현재 사용 중인 이용대장이 없습니다.</EmptyState>}
      <List>
        {activeGroups.map(({ id, records }) => (
          <UsageRecordCard
            key={id}
            records={records}
            onEndEarly={onEndEarly}
          />
        ))}
      </List>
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
  margin: 0 0 32px;
`;

const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;
