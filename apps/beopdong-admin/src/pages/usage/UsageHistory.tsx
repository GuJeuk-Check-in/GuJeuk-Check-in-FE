import { useState } from 'react';
import { ConfirmModal } from '@shared/ui/ConfirmModal';
import { useDeleteUsageHistory } from '@features/usage/delete-history';
import { UsageHistoryBoard } from '@widgets/usage';
import { findPurposeName, usePurposeOptions } from '@entities/purpose';
import { toUsageHistoryRecords, useUsageHistory } from '@entities/usage';
import { NoticeModal } from '@shared/ui/NoticeModal';

const getMissingPurposeName = (isLoading: boolean, isError: boolean) => {
  if (isLoading) return '목적 불러오는 중...';
  if (isError) return '목적 확인 불가';
  return '';
};

const UsageHistory = () => {
  const { modal, confirmModal, handleDelete } = useDeleteUsageHistory();
  const [selectedPurposeId, setSelectedPurposeId] = useState<number | null>(null);
  const {
    options,
    isLoading: isPurposeLoading,
    isFetching: isPurposeFetching,
    isError: isPurposeError,
    refetch: refetchPurposes,
  } = usePurposeOptions();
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

  const missingPurposeName = getMissingPurposeName(isPurposeLoading, isPurposeError);
  const records = toUsageHistoryRecords(
    data ?? [],
    (purposeId) => findPurposeName(options, purposeId) ?? missingPurposeName,
  );

  return (
    <>
      <UsageHistoryBoard
        records={records}
        purposeFilters={options}
        selectedPurposeId={selectedPurposeId}
        isPurposeLoading={isPurposeLoading}
        hasPurposeError={isPurposeError}
        isRetryingPurposes={isPurposeFetching}
        onRetryPurposes={() => refetchPurposes()}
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
      <NoticeModal isOpen={modal.isOpen} config={modal.config} onClose={modal.closeModal} />
      <ConfirmModal isOpen={confirmModal.isOpen} config={confirmModal.config} onClose={confirmModal.closeModal} />
    </>
  );
};

export default UsageHistory;
