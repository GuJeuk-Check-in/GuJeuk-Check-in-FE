import { useState } from 'react';

import { useDeleteUsageHistory } from '@features/usage/delete-history';
import { UsageHistoryBoard } from '@widgets/usage';
import { findPurposeName, usePurposeOptions, type PurposeOption } from '@entities/purpose';
import { toUsageHistoryRecords, useUsageHistory } from '@entities/usage';

import { ConfirmModal } from '@shared/ui/ConfirmModal';
import { LoadFailureModal } from '@shared/ui/LoadFailureModal';
import { NoticeModal } from '@shared/ui/NoticeModal';

const LOAD_FAILURE_TITLE = '종료된 이용대장을 불러오지 못했어요';
const DELETED_PURPOSE_NAME = '삭제된 이용대장';

const toHistoryFilters = (options: readonly PurposeOption[]) =>
  options.filter(({ isLocked }) => isLocked);

const UsageHistory = () => {
  const { modal, confirmModal, handleDelete } = useDeleteUsageHistory();
  const {
    options,
    isLoading: isPurposeLoading,
    isError: isPurposeError,
    error: purposeError,
    errorUpdatedAt: purposeErrorUpdatedAt,
    refetch: refetchPurposes,
  } = usePurposeOptions();

  const [selectedPurposeId, setSelectedPurposeId] = useState<number | null>(null);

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
  const purposeFilters = toHistoryFilters(options);
  const records = toUsageHistoryRecords(
    isPurposeMissing ? [] : data ?? [],
    (purpose) =>
      typeof purpose === 'number' ? findPurposeName(options, purpose) ?? DELETED_PURPOSE_NAME : purpose,
  );

  const handleRetry = () => {
    if (isPurposeError) void refetchPurposes();
    if (!isError) return;

    void (isFetchNextPageError ? fetchNextPage() : refetch());
  };

  return (
    <>
      <UsageHistoryBoard
        records={records}
        purposeFilters={purposeFilters}
        selectedPurposeId={selectedPurposeId}
        isPurposeLoading={isPurposeLoading}
        hasMore={hasNextPage && !isFetchNextPageError}
        isLoadingMore={isFetchingNextPage}
        isLoading={isPending || isPurposeLoading}
        hasLoadError={(isError && !data) || isPurposeMissing}
        isRefreshing={isFetching}
        onSelectPurpose={setSelectedPurposeId}
        onLoadMore={fetchNextPage}
        onDelete={handleDelete}
      />
      <LoadFailureModal
        title={LOAD_FAILURE_TITLE}
        isError={isError || isPurposeError}
        isNextPage={isFetchNextPageError && !isPurposeError}
        error={isPurposeError ? purposeError : error}
        failedAt={Math.max(errorUpdatedAt, purposeErrorUpdatedAt)}
        onRetry={handleRetry}
        blockers={[confirmModal.isOpen, modal.isOpen]}
      />
      <NoticeModal isOpen={modal.isOpen} config={modal.config} onClose={modal.closeModal} />
      <ConfirmModal isOpen={confirmModal.isOpen} config={confirmModal.config} onClose={confirmModal.closeModal} />
    </>
  );
};

export default UsageHistory;
