import { UsageRecordCard, UsageRecordCardSkeleton } from '@entities/usage';
import type { UsageGroup, UsageRecord } from '@entities/usage';
import { EmptyView } from '@center/ui/feedback';
import styled from '@emotion/styled';
import { PageTitle } from '@shared/ui';

const SKELETON_ROW_COUNTS = [3, 1, 2];

interface CurrentUsageBoardProps {
  groups: readonly UsageGroup[];
  isLoading: boolean;
  hasLoadError: boolean;
  onEndEarly: (record: UsageRecord) => void;
}

export const CurrentUsageBoard = ({
  groups,
  isLoading,
  hasLoadError,
  onEndEarly,
}: CurrentUsageBoardProps) => {
  const activeGroups = groups.filter(({ records }) => records.length > 0);
  const isEmpty = !isLoading && !hasLoadError && activeGroups.length === 0;

  return (
    <Container>
      <Title isLoading={isLoading}>현재 이용대장 사용 현황</Title>
      {isLoading && (
        <List role="status" aria-label="이용 현황 불러오는 중">
          {SKELETON_ROW_COUNTS.map((rowCount) => (
            <UsageRecordCardSkeleton key={rowCount} rowCount={rowCount} />
          ))}
        </List>
      )}
      {isEmpty && (
        <Empty title="현재 이용 중인 이용대장이 없습니다" hint="신청서가 필요한 방명록을 추가해주세요" />
      )}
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

const Empty = styled(EmptyView)`
  padding-bottom: 5rem;
`;

const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;
