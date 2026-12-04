import { useState } from 'react';
import styled from '@emotion/styled';
import { Modal, useModal } from '@center/ui/modal';

import { getApiErrorMessage } from '@entities/auth';
import type { School } from '@entities/school';
import {
  MAX_GRADE_BY_SCHOOL_TYPE,
  UserDetailFields,
  type UpdateUserRequest,
  type UserDetail,
} from '@entities/user';
import { SchoolSearchModal } from '@features/school/search-school';
import { useUpdateUser } from '@features/user/update-user';
import { readReloginDraft, useKeepDraftForRelogin } from '@shared/lib/reloginDraft';
import { useUnsavedChanges } from '@shared/lib/useUnsavedChanges';

import { ActionButton, CancelButton, EditButton } from '@shared/ui';
import { ConfirmModal } from '@shared/ui/ConfirmModal';

const SAVE_FAILURE_TITLE = '수정 실패';
const SAVE_FAILURE_MESSAGE = '회원 정보를 수정하지 못했습니다.';

const getDraftKey = (userId: string) => `user:${userId}`;

const isGradeOverLimit = (draft: UpdateUserRequest | null) => {
  if (!draft?.schoolType) return false;

  return draft.grade > MAX_GRADE_BY_SCHOOL_TYPE[draft.schoolType];
};

interface UserDetailViewProps {
  readonly userId: string;
  readonly user: UserDetail;
}

export const UserDetailView = ({ userId, user }: UserDetailViewProps) => {
  const modal = useModal();

  const { mutate: saveUser, isPending: isSaving } = useUpdateUser(userId);

  const draftKey = getDraftKey(userId);

  const [draft, setDraft] = useState(() => readReloginDraft<UpdateUserRequest>(draftKey));
  const [isSchoolSearchOpen, setSchoolSearchOpen] = useState(false);

  const initialDraft: UpdateUserRequest = { ...user, schoolType: null };
  const isEditing = draft !== null;
  const needsGradeChange = isGradeOverLimit(draft);

  const { isDirty, guard } = useUnsavedChanges({
    value: draft ?? initialDraft,
    initial: initialDraft,
    enabled: isEditing,
  });

  useKeepDraftForRelogin(draftKey, draft);

  const handleEdit = () => {
    setDraft(initialDraft);
  };

  const handleCancel = () => {
    setDraft(null);
  };

  const handleChange = (patch: Partial<UpdateUserRequest>) => {
    setDraft((previous) => previous && { ...previous, ...patch });
  };

  const handleSchoolSearchOpen = () => {
    setSchoolSearchOpen(true);
  };

  const handleSchoolSearchClose = () => {
    setSchoolSearchOpen(false);
  };

  const handleSchoolSelect = ({ schoolName, schoolType }: School) => {
    handleChange({
      school: schoolName,
      schoolType: schoolType === 'OTHER' ? null : schoolType,
    });

    handleSchoolSearchClose();
  };

  const handleSaveError = (error: unknown) => {
    modal.openModal({
      title: SAVE_FAILURE_TITLE,
      subtitle: getApiErrorMessage(error, SAVE_FAILURE_MESSAGE),
      buttons: [{ label: '확인', onClick: modal.closeModal }],
    });
  };

  const handleSave = () => {
    if (!draft || isSaving || needsGradeChange) return;

    saveUser(draft, {
      onSuccess: handleCancel,
      onError: handleSaveError,
    });
  };

  const renderActions = () => {
    if (!isEditing) {
      return <EditButton content="수정" onClick={handleEdit} />;
    }

    return (
      <>
        <CancelButton content="취소" onClick={handleCancel} disable={isSaving} />

        <ActionButton
          content={isSaving ? '저장 중' : '저장'}
          onClick={handleSave}
          disable={!isDirty || isSaving || needsGradeChange}
        />
      </>
    );
  };

  const renderSchoolSearch = () => {
    if (!draft || !isSchoolSearchOpen) return null;

    return (
      <SchoolSearchModal
        selectedName={draft.school}
        onSelect={handleSchoolSelect}
        onClose={handleSchoolSearchClose}
      />
    );
  };

  return (
    <>
      <Content>
        <FormFields disabled={isSaving}>
          <UserDetailFields
            user={draft ?? initialDraft}
            visitCount={user.visitCount}
            isEditing={isEditing}
            onChange={handleChange}
            onSchoolClick={handleSchoolSearchOpen}
          />
        </FormFields>

        {needsGradeChange && (
          <GradeNotice role="status">학교 유형에 맞는 학년을 다시 선택해주세요.</GradeNotice>
        )}

        <Actions>{renderActions()}</Actions>
      </Content>

      {renderSchoolSearch()}

      <Modal isOpen={modal.isOpen} config={modal.config} onClose={modal.closeModal} />

      <ConfirmModal isOpen={guard.isOpen} config={guard.config} onClose={guard.onClose} />
    </>
  );
};

const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: 32px;
`;

const FormFields = styled.fieldset`
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
`;

const GradeNotice = styled.p`
  margin: 0;
  text-align: center;
`;

const Actions = styled.div`
  display: flex;
  justify-content: center;
  gap: 3rem;

  @media (max-width: 768px) {
    gap: 1rem;

    > button {
      flex: 1;
      min-width: 0;
    }
  }
`;
