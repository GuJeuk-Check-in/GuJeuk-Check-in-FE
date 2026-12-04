import { useState } from 'react';
import styled from '@emotion/styled';
import { useModal } from '@center/ui/modal';
import { ActionButton, CancelButton, EditButton, BackLink, DetailPanel, LoadingOverlay } from '@shared/ui';
import {
  applyUsageHistoryPatch,
  toUpdateUsageHistoryRequest,
  UsageHistoryDetailFields,
  UsageHistoryDetailFieldsSkeleton,
  validateUsageHistoryDetail,
} from '@entities/usage';
import { useUpdateUsageHistory } from '@features/usage/update-history';
import { useUnsavedChanges } from '@shared/lib/useUnsavedChanges';
import { ConfirmModal } from '@shared/ui/ConfirmModal';
import { openInputCheckNotice } from '@shared/lib/openInputCheckNotice';
import type { UsageHistoryDetail, UsageTimeField } from '@entities/usage';
import { openFailureNotice } from '@shared/lib/openFailureNotice';
import { isBadRequestError, openBadRequestNotice } from '@shared/lib/openBadRequestNotice';
import { NoticeModal } from '@shared/ui/NoticeModal';

interface UsageHistoryDetailViewProps {
  readonly historyId: number;
  readonly detail: UsageHistoryDetail;
}

export const UsageHistoryDetailView = ({ historyId, detail }: UsageHistoryDetailViewProps) => {
  const [syncedDetail, setSyncedDetail] = useState(detail);
  const [saved, setSaved] = useState(detail);
  const [draft, setDraft] = useState(detail);
  const [isEditing, setIsEditing] = useState(false);
  const [openField, setOpenField] = useState<UsageTimeField | null>(null);
  const modal = useModal();
  const { mutate, isPending } = useUpdateUsageHistory();
  const { isDirty, guard } = useUnsavedChanges({ value: draft, initial: saved, enabled: isEditing });

  if (detail !== syncedDetail && !isEditing && !isPending) {
    setSyncedDetail(detail);
    setSaved(detail);
    setDraft(detail);
  }

  const handleEdit = () => setIsEditing(true);

  const handleCancel = () => {
    if (isPending) return;
    setDraft(saved);
    setOpenField(null);
    setIsEditing(false);
  };

  const handleSave = () => {
    const error = validateUsageHistoryDetail(draft);
    if (error) {
      openInputCheckNotice(modal, error);
      return;
    }
    if (isPending) return;

    setOpenField(null);
    mutate(
      { id: historyId, payload: toUpdateUsageHistoryRequest(draft) },
      {
        onSuccess: () => {
          setSaved(draft);
          setOpenField(null);
          setIsEditing(false);
          modal.openModal({
            title: '수정되었습니다',
            subtitle: '이용 기록이 저장되었습니다.',
            buttons: [{ label: '확인', onClick: modal.closeModal }],
          });
        },
        onError: (error) => {
          if (isBadRequestError(error)) {
            openBadRequestNotice(modal, error);
            return;
          }
          openFailureNotice(modal, {
            title: '수정에 실패했습니다',
            subtitle: '이용 기록을 수정하지 못했습니다. 입력한 내용을 확인한 뒤 다시 시도해주세요.',
          });
        },
      },
    );
  };

  return (
    <Card>
      <BackLink to="/usage/history" label="종료된 이용대장 목록으로" />
      <Content>
          <FieldGroup disabled={isPending}>
            <UsageHistoryDetailFields
              detail={draft}
              isEditing={isEditing}
              onChange={(patch) => setDraft((previous) => applyUsageHistoryPatch(previous, patch))}
              openField={openField}
              onOpenFieldChange={setOpenField}
            />
          </FieldGroup>
          <Actions>
            {isEditing ? (
              <>
                <CancelButton content="취소" onClick={handleCancel} disable={isPending} />
                <ActionButton content="저장" onClick={handleSave} disable={!isDirty || isPending} />
              </>
            ) : (
              <EditButton content="수정" onClick={handleEdit} />
            )}
          </Actions>
      </Content>
      <NoticeModal isOpen={modal.isOpen} config={modal.config} onClose={modal.closeModal} />
      <ConfirmModal isOpen={guard.isOpen} config={guard.config} onClose={guard.onClose} />
    </Card>
  );
};

export const UsageHistoryDetailLoading = ({ isLoading }: { readonly isLoading: boolean }) => (
  <Card>
    <BackLink to="/usage/history" label="종료된 이용대장 목록으로" />
    <Content inert>
      <UsageHistoryDetailFieldsSkeleton />
      <Actions>
        <CancelButton content="취소" onClick={() => undefined} />
        <ActionButton content="저장" onClick={() => undefined} />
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
