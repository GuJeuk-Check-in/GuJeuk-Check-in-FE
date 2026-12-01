import { useState } from 'react';
import { Modal } from '@center/ui/modal';
import { ConfirmModal } from '@shared/ui/ConfirmModal';
import { useDeleteUsageHistory } from '@features/usage/delete-history';
import { UsageHistoryBoard } from '@widgets/usage';
import { findPurposeName, usePurposeOptions } from '@entities/purpose';
import { toUsageHistoryRecords, useUsageHistory } from '@entities/usage';

const UsageHistory = () => {
  const { modal, confirmModal, handleDelete } = useDeleteUsageHistory();
  const [selectedPurposeId, setSelectedPurposeId] = useState<number | null>(null);
  const { options } = usePurposeOptions();
  const {
    data,
    isPending,
    isError,
    isRefetchError,
    isFetchNextPageError,
    isFetching,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useUsageHistory(selectedPurposeId ?? undefined);

  const records = toUsageHistoryRecords(data ?? [], (purposeId) => findPurposeName(options, purposeId) ?? '');

  return (
    <>
      <UsageHistoryBoard
        records={records}
        purposeFilters={options}
        selectedPurposeId={selectedPurposeId}
        hasMore={hasNextPage}
        isLoadingMore={isFetchingNextPage}
        isLoading={isPending}
        hasLoadError={isError && !data}
        hasRefreshError={isRefetchError}
        hasLoadMoreError={isFetchNextPageError}
        isRefreshing={isFetching}
        onRetry={() => refetch()}
        onSelectPurpose={setSelectedPurposeId}
        onLoadMore={fetchNextPage}
        onDelete={handleDelete}
      />
      <Modal isOpen={modal.isOpen} config={modal.config} onClose={modal.closeModal} />
      <ConfirmModal isOpen={confirmModal.isOpen} config={confirmModal.config} onClose={confirmModal.closeModal} />
    </>
  );
};

export default UsageHistory;
