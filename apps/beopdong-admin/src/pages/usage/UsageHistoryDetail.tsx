import styled from '@emotion/styled';
import { Navigate, useNavigate, useParams } from 'react-router-dom';

import { UsageHistoryDetailLoading, UsageHistoryDetailView } from '@widgets/usage';
import { useUsageHistoryDetail } from '@entities/usage';
import { useGoBack } from '@shared/lib/useGoBack';

import { PageTitle } from '@shared/ui';
import { LoadFailureModal } from '@shared/ui/LoadFailureModal';

const UsageHistoryDetail = () => {
  const { historyId } = useParams();
  const navigate = useNavigate();
  const goBack = useGoBack('/usage/history');
  const usageId = Number(historyId);
  const { data: detail, isLoading, isError, error, errorUpdatedAt, refetch } = useUsageHistoryDetail(usageId);

  const handleRetry = () => void refetch();
  const handleDeletedConfirm = () => navigate('/usage/history');

  if (!Number.isInteger(usageId)) return <Navigate to="/usage/history" replace />;

  return (
    <Container>
      <PageTitle>종료된 이용대장 상세</PageTitle>
      {detail ? (
        <UsageHistoryDetailView key={historyId} historyId={usageId} detail={detail} />
      ) : (
        <UsageHistoryDetailLoading isLoading={isLoading} />
      )}
      <LoadFailureModal
        title="종료된 이용대장 상세를 불러올 수 없어요"
        isError={isError && !detail}
        error={error}
        failedAt={errorUpdatedAt}
        onRetry={handleRetry}
        onBack={goBack}
        notFound={{
          title: '이미 삭제된 이용대장 기록입니다',
          subtitle: '목록으로 돌아가 최신 기록을 확인해주세요',
          confirmLabel: '목록으로',
          onConfirm: handleDeletedConfirm,
        }}
      />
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
