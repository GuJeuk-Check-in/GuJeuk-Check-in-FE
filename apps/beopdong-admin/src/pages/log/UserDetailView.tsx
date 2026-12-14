import { useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';

import { UserVisitDetail, VisitPageLayout } from '@widgets/log';
import { isAdultAge, useFetchVisitDetail } from '@entities/log';
import { getVisitPurposeOptions, usePurposeOptions } from '@entities/purpose';
import { useGoBack } from '@shared/lib/useGoBack';

import { LoadingOverlay } from '@shared/ui';
import { LoadFailureModal } from '@shared/ui/LoadFailureModal';

const UserDetailView = () => {
  const { logId } = useParams();
  const navigate = useNavigate();
  const goBack = useGoBack('/log');
  const queryClient = useQueryClient();
  const { data: visit, isLoading, isError, error, errorUpdatedAt, refetch } = useFetchVisitDetail(logId);
  const { options } = usePurposeOptions();

  const variant = visit && isAdultAge(visit.age) ? 'adult' : 'minor';
  const purposeOptions = getVisitPurposeOptions(
    variant,
    options.map(({ name }) => name)
  );

  const handleRetry = () => void refetch();

  const handleDeletedConfirm = () => {
    void queryClient.invalidateQueries({ queryKey: ['visitList'] });
    navigate('/log');
  };

  return (
    <VisitPageLayout title="방명록 상세">
      <UserVisitDetail key={visit?.id} visit={visit} purposeOptions={purposeOptions} />
      {isLoading && <LoadingOverlay label="상세 불러오는 중" />}
      <LoadFailureModal
        title="방명록 상세를 불러올 수 없어요"
        isError={isError}
        error={error}
        failedAt={errorUpdatedAt}
        onRetry={handleRetry}
        onBack={goBack}
        notFound={{
          title: '이미 삭제된 방명록입니다',
          subtitle: '목록으로 돌아가 최신 기록을 확인해주세요',
          confirmLabel: '목록으로',
          onConfirm: handleDeletedConfirm,
        }}
      />
    </VisitPageLayout>
  );
};

export default UserDetailView;
