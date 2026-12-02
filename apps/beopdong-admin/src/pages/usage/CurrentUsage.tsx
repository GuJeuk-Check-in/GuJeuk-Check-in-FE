import { ConfirmModal } from '@shared/ui/ConfirmModal';
import { useEndEarlyUsage } from '@features/usage/end-early';
import { CurrentUsageBoard } from '@widgets/usage';
import { toUsageGroups, useUsageStatus } from '@entities/usage';
import { NoticeModal } from '@shared/ui/NoticeModal';

const CurrentUsage = () => {
  const { modal, confirmModal, handleEndEarly } = useEndEarlyUsage();
  const { data: usageStatus, isPending, isError, isFetching, refetch } = useUsageStatus();

  return (
    <>
      <CurrentUsageBoard
        groups={usageStatus ? toUsageGroups(usageStatus) : []}
        isLoading={isPending}
        hasLoadError={isError && !usageStatus}
        hasRefreshError={isError && !!usageStatus}
        isRefreshing={isFetching}
        onRetry={() => refetch()}
        onEndEarly={handleEndEarly}
      />
      <NoticeModal isOpen={modal.isOpen} config={modal.config} onClose={modal.closeModal} />
      <ConfirmModal isOpen={confirmModal.isOpen} config={confirmModal.config} onClose={confirmModal.closeModal} />
    </>
  );
};

export default CurrentUsage;
