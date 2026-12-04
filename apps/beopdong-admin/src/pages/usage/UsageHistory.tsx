import { useState } from 'react';
import { ConfirmModal } from '@shared/ui/ConfirmModal';
import { useDeleteUsageHistory } from '@features/usage/delete-history';
import { UsageHistoryBoard } from '@widgets/usage';
import { findPurposeName, usePurposeOptions } from '@entities/purpose';
import { toUsageHistoryRecords, useUsageHistory } from '@entities/usage';
import { NoticeModal } from '@shared/ui/NoticeModal';
import { LoadFailureModal } from '@shared/ui/LoadFailureModal';

const UsageHistory = () => {
  const { modal, confirmModal, handleDelete } = useDeleteUsageHistory();
  const [selectedPurposeId, setSelectedPurposeId] = useState<number | null>(null);
  const {
    options,
    isLoading: isPurposeLoading,
    isError: isPurposeError,
    error: purposeError,
    errorUpdatedAt: purposeErrorUpdatedAt,
    refetch: refetchPurposes,
  } = usePurposeOptions();
  const {
    data,
    isPending,
    isError,
    error,
    errorUpdatedAt,
    isFetchNextPageError,
    isFetching,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useUsageHistory(selectedPurposeId ?? undefined);

  const isPurposeMissing = isPurposeError && options.length === 0;
  const records = toUsageHistoryRecords(
    isPurposeMissing ? [] : data ?? [],
    (purposeId) => findPurposeName(options, purposeId) ?? '',
  );

  const retry = () => {
    if (isPurposeError) void refetchPurposes();
    if (!isError) return;
    void (isFetchNextPageError ? fetchNextPage() : refetch());
  };

  return (
    <>
      <UsageHistoryBoard
        records={records}
        purposeFilters={options}
        selectedPurposeId={selectedPurposeId}
        isPurposeLoading={isPurposeLoading}
        hasMore={hasNextPage}
        isLoadingMore={isFetchingNextPage}
        isLoading={isPending || isPurposeLoading}
        hasLoadError={(isError && !data) || isPurposeMissing}
        isRefreshing={isFetching}
        onSelectPurpose={setSelectedPurposeId}
        onLoadMore={fetchNextPage}
        onDelete={handleDelete}
      />
      <LoadFailureModal
        title="종료된 이용대장을 불러오지 못했어요"
        isError={isError || isPurposeError}
        error={isPurposeError ? purposeError : error}
        failedAt={Math.max(errorUpdatedAt, purposeErrorUpdatedAt)}
        onRetry={retry}
        blockers={[confirmModal.isOpen, modal.isOpen]}
      />
      <NoticeModal isOpen={modal.isOpen} config={modal.config} onClose={modal.closeModal} />
      <ConfirmModal isOpen={confirmModal.isOpen} config={confirmModal.config} onClose={confirmModal.closeModal} />
    </>
  );
};

export default UsageHistory;
