import { ConfirmModal } from '@shared/ui/ConfirmModal';
import { useEndEarlyUsage } from '@features/usage/end-early';
import { CurrentUsageBoard } from '@widgets/usage';
import { toUsageGroups, useUsageStatus } from '@entities/usage';
import { NoticeModal } from '@shared/ui/NoticeModal';
import { LoadFailureModal } from '@shared/ui/LoadFailureModal';

const CurrentUsage = () => {
  const { modal, confirmModal, handleEndEarly } = useEndEarlyUsage();
  const { data: usageStatus, isPending, isError, error, errorUpdatedAt, refetch } = useUsageStatus();

  return (
    <>
      <CurrentUsageBoard
        groups={usageStatus ? toUsageGroups(usageStatus) : []}
        isLoading={isPending}
        hasLoadError={isError && !usageStatus}
        onEndEarly={handleEndEarly}
      />
      <LoadFailureModal
        title="현재 이용 현황을 불러오지 못했어요"
        isError={isError}
        error={error}
        failedAt={errorUpdatedAt}
        onRetry={() => void refetch()}
        blockers={[confirmModal.isOpen, modal.isOpen]}
      />
      <NoticeModal isOpen={modal.isOpen} config={modal.config} onClose={modal.closeModal} />
      <ConfirmModal isOpen={confirmModal.isOpen} config={confirmModal.config} onClose={confirmModal.closeModal} />
    </>
  );
};

export default CurrentUsage;
