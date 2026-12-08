import { useState } from 'react';
import styled from '@emotion/styled';
import { EmptyView } from '@center/ui/feedback';
import { ConfirmModal } from '@shared/ui/ConfirmModal';
import { FailureModal } from '@shared/ui/FailureModal';
import { LoadFailureModal } from '@shared/ui/LoadFailureModal';
import { NoticeModal } from '@shared/ui/NoticeModal';
import { SortableBoardShell, SortableTile } from '@center/ui/sortable-board';
import { usePurposeManagement } from '@features/purpose/manage-purpose';
import { PurposeCard, usePurposeList } from '@entities/purpose';
import { PurposeAddBox, PurposeAddModal } from '@features/purpose/create-purpose';
import { PurposeBoardLoading } from './PurposeBoardLoading';
import { purposeGridColumns } from './purposeGridColumns';

export const PurposeBoard = () => {
  const { data: purposes, isLoading, isLoadingError, isRefetchError, refetch, error, errorUpdatedAt } = usePurposeList();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const { items, sensors, handleDragEnd, announcement, isReordering, isDeleting, modal, failureModal, confirmModal, handleCreate, handleUpdate, handleDelete } =
    usePurposeManagement(purposes);

  return (
    <>
      <HiddenTitle id="admin-page-title" tabIndex={-1}>이용대장 관리</HiddenTitle>
      {isLoading ? (
        <PurposeBoardLoading />
      ) : (
        <Board
          isLoading={false}
          isError={false}
          error={null}
          items={items.map((item) => item.id)}
          sensors={sensors}
          onDragEnd={handleDragEnd}
          touchAction="pan-y"
          leadingSlot={<PurposeAddBox onClick={() => setIsAddOpen(true)} />}
          afterGridSlot={
            purposes?.length === 0 && (
              <Empty title="현재 추가된 이용대장이 없습니다" hint="이용대장을 추가해주세요" />
            )
          }
        >
          {items.map((purpose) => (
            <SortableTile
              key={purpose.id}
              id={purpose.id}
              label={`${purpose.purpose} 순서 변경`}
              disabled={isReordering || modal.isOpen || failureModal.isOpen || confirmModal.isOpen}
            >
              <PurposeCard
                purpose={purpose}
                onUpdate={handleUpdate}
                onDelete={handleDelete}
                isDeleting={isDeleting}
              />
            </SortableTile>
          ))}
        </Board>
      )}
      <LoadFailureModal
        title="이용대장 목록을 불러오지 못했어요"
        isError={isLoadingError || isRefetchError}
        error={error}
        failedAt={errorUpdatedAt}
        onRetry={() => void refetch()}
        blockers={[isAddOpen, modal.isOpen, failureModal.isOpen, confirmModal.isOpen]}
      />
      {isAddOpen && (
        <PurposeAddModal
          onClose={() => setIsAddOpen(false)}
          onSubmit={(label) => {
            if (handleCreate(label)) setIsAddOpen(false);
          }}
        />
      )}
      <HiddenStatus role="status" aria-live="polite">{announcement}</HiddenStatus>
      <NoticeModal isOpen={modal.isOpen} config={modal.config} onClose={modal.closeModal} />
      <FailureModal isOpen={failureModal.isOpen} config={failureModal.config} onClose={failureModal.closeModal} />
      <ConfirmModal isOpen={confirmModal.isOpen} config={confirmModal.config} onClose={confirmModal.closeModal} />
    </>
  );
};

const Board = styled(SortableBoardShell)`
  ${purposeGridColumns};
`;

const Empty = styled(EmptyView)`
  padding-bottom: 10rem;
`;

const HiddenTitle = styled.h1`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

const HiddenStatus = styled.div`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
`;
