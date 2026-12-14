import { useState } from 'react';
import styled from '@emotion/styled';

import { useModal } from '@center/ui/modal';

import {
  applyUsageHistoryPatch,
  toUpdateUsageHistoryRequest,
  UsageHistoryDetailFields,
  UsageHistoryDetailFieldsSkeleton,
  validateUsageHistoryDetail,
} from '@entities/usage';
import type { UsageHistoryDetail, UsageHistoryDetailPatch, UsageTimeField } from '@entities/usage';
import { findPurposeId, useDisabledSeats, usePurposeOptions } from '@entities/purpose';
import { useUpdateUsageHistory } from '@features/usage/update-history';
import { isBadRequestError, openBadRequestNotice } from '@shared/lib/openBadRequestNotice';
import { openFailureNotice } from '@shared/lib/openFailureNotice';
import { openInputCheckNotice } from '@shared/lib/openInputCheckNotice';
import { readReloginDraft, useKeepDraftForRelogin } from '@shared/lib/reloginDraft';
import { useUnsavedChanges } from '@shared/lib/useUnsavedChanges';

import { ActionButton, BackLink, CancelButton, DetailPanel, EditButton, LoadingOverlay } from '@shared/ui';
import { ConfirmModal } from '@shared/ui/ConfirmModal';
import { NoticeModal } from '@shared/ui/NoticeModal';

const LIST_PATH = '/usage/history';
const SAVE_FAILURE_TITLE = '수정에 실패했습니다';
const SAVE_FAILURE_MESSAGE = '이용 기록을 수정하지 못했습니다. 입력한 내용을 확인한 뒤 다시 시도해주세요.';

const SEAT_UNAVAILABLE_NOTICE = {
  title: '고장난 좌석입니다',
  subtitle: '다른 좌석을 선택해주세요',
  confirmLabel: '목록으로',
};

const SEAT_NOT_LOADED_NOTICE = {
  title: '좌석 정보를 불러오지 못했습니다',
  subtitle: '잠시 후 다시 저장해주세요',
};

const PURPOSE_NOT_LOADED_NOTICE = {
  title: '이용대장 정보를 불러오지 못했습니다',
  subtitle: '잠시 후 다시 저장해주세요',
};

const DELETED_PURPOSE_NOTICE = {
  title: SAVE_FAILURE_TITLE,
  subtitle: '삭제된 이용대장의 기록은 수정할 수 없습니다',
};

const getDraftKey = (historyId: number) => `usage:${historyId}`;

const getSeat = (detail: UsageHistoryDetail) => (detail.kind === 'pc' ? detail.seat : undefined);

const getSeatErrorNotice = (
  seat: number | undefined,
  savedSeat: number | undefined,
  disabledSeats: readonly number[] | undefined,
) => {
  if (seat === undefined || seat === savedSeat) return null;
  if (disabledSeats === undefined) return SEAT_NOT_LOADED_NOTICE;
  if (disabledSeats.includes(seat)) return SEAT_UNAVAILABLE_NOTICE;

  return null;
};

const ignoreClick = () => undefined;

interface UsageHistoryReloginDraft {
  readonly detail: UsageHistoryDetail;
  readonly countText: string | null;
}

interface UsageHistoryDetailViewProps {
  readonly historyId: number;
  readonly detail: UsageHistoryDetail;
}

export const UsageHistoryDetailView = ({ historyId, detail }: UsageHistoryDetailViewProps) => {
  const modal = useModal();

  const { disabledSeats } = useDisabledSeats();
  const { options, isLoading: isPurposeLoading, isError: isPurposeError, refetch } = usePurposeOptions();
  const { mutate, isPending } = useUpdateUsageHistory();

  const draftKey = getDraftKey(historyId);

  const [restoredDraft] = useState(() => readReloginDraft<UsageHistoryReloginDraft>(draftKey));
  const [syncedDetail, setSyncedDetail] = useState(detail);
  const [saved, setSaved] = useState(detail);
  const [draft, setDraft] = useState(restoredDraft?.detail ?? detail);
  const [countText, setCountText] = useState(restoredDraft?.countText ?? null);
  const [isEditing, setIsEditing] = useState(restoredDraft !== null);
  const [openField, setOpenField] = useState<UsageTimeField | null>(null);

  const savedSeat = getSeat(saved);

  const { isDirty, guard } = useUnsavedChanges({ value: draft, initial: saved, enabled: isEditing });

  useKeepDraftForRelogin(draftKey, isEditing ? { detail: draft, countText } : null);

  if (detail !== syncedDetail && !isEditing && !isPending) {
    setSyncedDetail(detail);
    setSaved(detail);
    setDraft(detail);
  }

  const handleEdit = () => {
    setIsEditing(true);
  };

  const closeEditing = () => {
    setOpenField(null);
    setCountText(null);
    setIsEditing(false);
  };

  const handleCancel = () => {
    if (isPending) return;

    setDraft(saved);
    closeEditing();
  };

  const handleChange = (patch: UsageHistoryDetailPatch) => {
    setDraft((previous) => applyUsageHistoryPatch(previous, patch));
  };

  const handleSaveSuccess = () => {
    setSaved(draft);
    closeEditing();
  };

  const handleSaveError = (error: unknown) => {
    if (isBadRequestError(error)) {
      openBadRequestNotice(modal, error);
      return;
    }

    openFailureNotice(modal, { title: SAVE_FAILURE_TITLE, subtitle: SAVE_FAILURE_MESSAGE });
  };

  const handleMissingPurpose = () => {
    const isNotLoaded = isPurposeLoading || (isPurposeError && options.length === 0);

    if (isNotLoaded) void refetch();

    openFailureNotice(modal, isNotLoaded ? PURPOSE_NOT_LOADED_NOTICE : DELETED_PURPOSE_NOTICE);
  };

  const handleSave = () => {
    const error = validateUsageHistoryDetail(draft);

    if (error) {
      openInputCheckNotice(modal, error);
      return;
    }

    const seatErrorNotice = getSeatErrorNotice(getSeat(draft), savedSeat, disabledSeats);

    if (seatErrorNotice) {
      openFailureNotice(modal, seatErrorNotice);
      return;
    }

    const purposeId =
      typeof draft.purpose === 'number' ? draft.purpose : findPurposeId(options, draft.purpose);

    if (purposeId === null) {
      handleMissingPurpose();
      return;
    }

    if (isPending) return;

    setOpenField(null);
    mutate(
      { id: historyId, payload: toUpdateUsageHistoryRequest(draft, purposeId) },
      { onSuccess: handleSaveSuccess, onError: handleSaveError },
    );
  };

  const renderActions = () => {
    if (!isEditing) {
      return <EditButton content="수정" onClick={handleEdit} />;
    }

    return (
      <>
        <CancelButton content="취소" onClick={handleCancel} disable={isPending} />

        <ActionButton content="저장" onClick={handleSave} disable={!isDirty || isPending} />
      </>
    );
  };

  return (
    <Card>
      <BackLink to={LIST_PATH} label="종료된 이용대장 목록으로" />

      <Content>
        <FieldGroup disabled={isPending}>
          <UsageHistoryDetailFields
            detail={draft}
            isEditing={isEditing}
            onChange={handleChange}
            countText={countText}
            onCountTextChange={setCountText}
            openField={openField}
            onOpenFieldChange={setOpenField}
            disabledSeats={disabledSeats}
            savedSeat={savedSeat}
          />
        </FieldGroup>

        <Actions>{renderActions()}</Actions>
      </Content>

      <NoticeModal isOpen={modal.isOpen} config={modal.config} onClose={modal.closeModal} />

      <ConfirmModal isOpen={guard.isOpen} config={guard.config} onClose={guard.onClose} />
    </Card>
  );
};

export const UsageHistoryDetailLoading = ({ isLoading }: { readonly isLoading: boolean }) => (
  <Card>
    <BackLink to={LIST_PATH} label="종료된 이용대장 목록으로" />

    <Content inert>
      <UsageHistoryDetailFieldsSkeleton />

      <Actions>
        <CancelButton content="취소" onClick={ignoreClick} />

        <ActionButton content="저장" onClick={ignoreClick} />
      </Actions>
    </Content>

    {isLoading && <LoadingOverlay label="상세 불러오는 중" />}
  </Card>
);

const Card = styled(DetailPanel)`
  gap: 32px;
`;

const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: 32px;
  width: 100%;
  margin: 0 auto;
`;

const FieldGroup = styled.fieldset`
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
`;

const Actions = styled.div`
  display: flex;
  justify-content: center;
  gap: 3rem;
`;
