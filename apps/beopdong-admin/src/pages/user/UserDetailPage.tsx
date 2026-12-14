import styled from '@emotion/styled';
import { useNavigate, useParams } from 'react-router-dom';

import { useUserDetail } from '@entities/user';
import { UserDetailView, UserDetailViewLoading } from '@widgets/user';
import { useGoBack } from '@shared/lib/useGoBack';

import { BackLink, DetailPanel, LoadingOverlay, PageTitle } from '@shared/ui';
import { LoadFailureModal } from '@shared/ui/LoadFailureModal';

const UserDetailContent = ({ userId }: { userId: string }) => {
  const navigate = useNavigate();
  const goBack = useGoBack('/organ/user/all');
  const { data, error, errorUpdatedAt, isError, isPending, refetch } = useUserDetail(userId);

  const handleRetry = () => void refetch();
  const handleDeletedConfirm = () => navigate('/organ/user/all');

  return (
    <>
      {data ? <UserDetailView userId={userId} user={data} /> : <UserDetailViewLoading />}
      {isPending && <LoadingOverlay label="상세 불러오는 중" />}
      <LoadFailureModal
        title="회원 정보를 불러오지 못했어요"
        isError={isError && !data}
        error={error}
        failedAt={errorUpdatedAt}
        onRetry={handleRetry}
        onBack={goBack}
        notFound={{
          title: '회원을 찾을 수 없습니다',
          subtitle: '목록으로 돌아가 최신 기록을 확인해주세요',
          confirmLabel: '목록으로',
          onConfirm: handleDeletedConfirm,
        }}
      />
    </>
  );
};

const UserDetailPage = () => {
  const { userId } = useParams();

  return (
    <Container>
      <Title>회원 상세</Title>
      <DetailPanel>
        <BackLink to="/organ/user/all" label="회원 목록으로" />
        {userId && /^[1-9]\d*$/.test(userId) ? (
          <UserDetailContent key={userId} userId={userId} />
        ) : (
          <Status role="alert">올바르지 않은 회원 번호입니다.</Status>
        )}
      </DetailPanel>
    </Container>
  );
};

export default UserDetailPage;

const Container = styled.section`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 32px;
  width: 100%;
  min-width: 0;
`;

const Title = styled(PageTitle)`
  width: min(100%, 1280px);
`;

const Status = styled.p`
  margin: 0;
  text-align: center;
`;
