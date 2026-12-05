import { usePurposeOptions } from '@entities/purpose';
import { VisitForm, VisitPageLayout } from '@widgets/log';
import { LoadingOverlay } from '@shared/ui';
import { LoadFailureModal } from '@shared/ui/LoadFailureModal';

const UserDetail = () => {
  const { options, isLoading, isError, error, errorUpdatedAt, refetch } = usePurposeOptions();
  const hasLoadError = isError && options.length === 0;

  return (
    <VisitPageLayout title="방명록 추가">
      {!hasLoadError && <VisitForm purposeNames={options.map(({ name }) => name)} isLoading={isLoading} />}
      {isLoading && <LoadingOverlay label="정보 불러오는 중" />}
      <LoadFailureModal
        title="이용대장 목록을 불러오지 못했어요"
        isError={hasLoadError}
        error={error}
        failedAt={errorUpdatedAt}
        onRetry={() => void refetch()}
      />
    </VisitPageLayout>
  );
};

export default UserDetail;
