import styled from '@emotion/styled';
import { useParams } from 'react-router-dom';
import { UsageHistoryDetailView } from '@widgets/usage';
import { LoadErrorView } from '@center/ui/feedback';
import { useUsageHistoryDetail } from '@entities/usage';
import { LoadingView, PageTitle } from '@shared/ui';

const UsageHistoryDetail = () => {
  const { historyId } = useParams();
  const { data: detail, isLoading, refetch } = useUsageHistoryDetail(Number(historyId));

  return (
    <Container>
      <PageTitle>종료 기록 상세</PageTitle>
      {detail && <UsageHistoryDetailView key={historyId} historyId={Number(historyId)} detail={detail} />}
      {isLoading && <LoadingView />}
      {!isLoading && !detail && (
        <LoadErrorView
          title="종료된 이용대장 기록을 찾을 수 없습니다"
          hint="다시 시도해주세요"
          retryLabel="다시 조회하기"
          onRetry={() => refetch()}
        />
      )}
    </Container>
  );
};

export default UsageHistoryDetail;

const Container = styled.section`
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 32px;
  width: 100%;
  min-width: 0;
`;
