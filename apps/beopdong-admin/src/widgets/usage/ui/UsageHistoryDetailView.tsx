import { useState } from 'react';
import { useParams } from 'react-router-dom';
import styled from '@emotion/styled';
import { adminTokens } from '@center/tokens';
import { Modal, useModal } from '@center/ui/modal';

import { applyUsageHistoryPatch, UsageHistoryDetailFields, validateUsageHistoryDetail } from '@entities/usage';
import type { UsageHistoryDetail, UsageHistoryDetailPatch, UsageTimeField } from '@entities/usage';
import { openApiPendingNotice } from '@shared/lib/openApiPendingNotice';
import { openInputCheckNotice } from '@shared/lib/openInputCheckNotice';
import { readReloginDraft, useKeepDraftForRelogin } from '@shared/lib/reloginDraft';
import { useUnsavedChanges } from '@shared/lib/useUnsavedChanges';

import { ActionButton, BackLink, CancelButton, DetailPanel, EditButton } from '@shared/ui';
import { ConfirmModal } from '@shared/ui/ConfirmModal';

const LIST_PATH = '/usage/history';

const getDraftKey = (historyId?: string) => `usage:${historyId}`;

interface UsageHistoryDetailViewProps {
  readonly detail?: UsageHistoryDetail;
}

export const UsageHistoryDetailView = ({ detail }: UsageHistoryDetailViewProps) => {
  const { historyId } = useParams();
  const modal = useModal();

  const draftKey = getDraftKey(historyId);

  const [restoredDraft] = useState(() => readReloginDraft<UsageHistoryDetail>(draftKey));
  const [draft, setDraft] = useState(restoredDraft ?? detail);
  const [isEditing, setIsEditing] = useState(restoredDraft !== null);
  const [openField, setOpenField] = useState<UsageTimeField | null>(null);

  const { isDirty, guard } = useUnsavedChanges({ value: draft, initial: detail, enabled: isEditing });

  useKeepDraftForRelogin(draftKey, isEditing ? draft : null);

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setDraft(detail);
    setOpenField(null);
    setIsEditing(false);
  };

  const handleChange = (patch: UsageHistoryDetailPatch) => {
    setDraft((previous) => previous && applyUsageHistoryPatch(previous, patch));
  };

  const handleSave = () => {
    const error = draft && validateUsageHistoryDetail(draft);

    if (error) {
      openInputCheckNotice(modal, error);
      return;
    }

    openApiPendingNotice(modal, '수정');
  };

  const renderActions = () => {
    if (!isEditing) {
      return <EditButton content="수정" onClick={handleEdit} />;
    }

    return (
      <>
        <CancelButton content="취소" onClick={handleCancel} />

        <ActionButton content="저장" onClick={handleSave} disable={!isDirty} />
      </>
    );
  };

  const renderContent = () => {
    if (!draft) {
      return <StatusText role="status">종료된 이용대장 기록을 찾을 수 없습니다.</StatusText>;
    }

    return (
      <Content>
        <UsageHistoryDetailFields
          detail={draft}
          isEditing={isEditing}
          onChange={handleChange}
          openField={openField}
          onOpenFieldChange={setOpenField}
        />

        <Actions>{renderActions()}</Actions>
      </Content>
    );
  };

  return (
    <Card>
      <BackLink to={LIST_PATH} label="종료된 이용대장 목록으로" />

      {renderContent()}

      <Modal isOpen={modal.isOpen} config={modal.config} onClose={modal.closeModal} />

      <ConfirmModal isOpen={guard.isOpen} config={guard.config} onClose={guard.onClose} />
    </Card>
  );
};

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

const Actions = styled.div`
  display: flex;
  justify-content: center;
  gap: 3rem;
`;

const StatusText = styled.p`
  margin: 0;
  color: ${({ theme }) => adminTokens(theme).colors.secondaryText};
  font-size: 20px;
  line-height: 1.6;
`;
