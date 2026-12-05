import styled from '@emotion/styled';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { UsageHistoryDetailLoading, UsageHistoryDetailView } from '@widgets/usage';
import { useUsageHistoryDetail } from '@entities/usage';
import { PageTitle } from '@shared/ui';
import { useGoBack } from '@shared/lib/useGoBack';
import { LoadFailureModal } from '@shared/ui/LoadFailureModal';

const UsageHistoryDetail = () => {
  const { historyId } = useParams();
  const navigate = useNavigate();
  const goBack = useGoBack('/usage/history');
  const { data: detail, isLoading, isError, error, errorUpdatedAt } = useUsageHistoryDetail(Number(historyId));

  if (!Number.isInteger(Number(historyId))) return <Navigate to="/usage/history" replace />;

  return (
    <Container>
      <PageTitle>종료된 이용대장 상세</PageTitle>
      {detail ? (
        <UsageHistoryDetailView key={historyId} historyId={Number(historyId)} detail={detail} />
      ) : (
        <UsageHistoryDetailLoading isLoading={isLoading} />
      )}
      <LoadFailureModal
        title="종료된 이용대장 상세를 불러올 수 없어요"
        isError={isError && !detail}
        error={error}
        failedAt={errorUpdatedAt}
        onBack={goBack}
        notFound={{
          title: '이미 삭제된 이용대장 기록입니다',
          subtitle: '목록으로 돌아가 최신 기록을 확인해주세요',
          confirmLabel: '목록으로',
          onConfirm: () => navigate('/usage/history'),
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
