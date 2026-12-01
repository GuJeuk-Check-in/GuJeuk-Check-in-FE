import { Modal } from '@center/ui/modal';
import { ConfirmModal } from '@shared/ui/ConfirmModal';
import { useEndEarlyUsage } from '@features/usage/end-early';
import { CurrentUsageBoard } from '@widgets/usage';
import { toUsageGroups, useUsageStatus } from '@entities/usage';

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
      <Modal isOpen={modal.isOpen} config={modal.config} onClose={modal.closeModal} />
      <ConfirmModal isOpen={confirmModal.isOpen} config={confirmModal.config} onClose={confirmModal.closeModal} />
    </>
  );
};

export default CurrentUsage;
