import { useState } from 'react';
import styled from '@emotion/styled';

import { formatPhone, toPhoneDigits } from '@center/ui/form';
import { useModal } from '@center/ui/modal';

import type { School } from '@entities/school';
import {
  inferSchoolType,
  MAX_GRADE_BY_SCHOOL_TYPE,
  UserDetailFields,
  UserDetailFieldsSkeleton,
  type UpdateUserRequest,
  type UserDetail,
} from '@entities/user';
import { SchoolSearchModal } from '@features/school/search-school';
import { useUpdateUser } from '@features/user/update-user';
import { getApiErrorMessage } from '@shared/lib/getApiErrorMessage';
import { openFailureNotice } from '@shared/lib/openFailureNotice';
import { openInputCheckNotice } from '@shared/lib/openInputCheckNotice';
import { getPhoneError } from '@shared/lib/phoneError';
import { readReloginDraft, useKeepDraftForRelogin } from '@shared/lib/reloginDraft';
import { useUnsavedChanges } from '@shared/lib/useUnsavedChanges';

import { ActionButton, CancelButton, EditButton } from '@shared/ui';
import { ConfirmModal } from '@shared/ui/ConfirmModal';
import { NoticeModal } from '@shared/ui/NoticeModal';

const SAVE_FAILURE_TITLE = '수정 실패';
const SAVE_FAILURE_MESSAGE = '회원 정보를 수정하지 못했습니다.';
const REQUIRED_PHONE_ERROR = '모든 필수 필드를 입력해주세요.';

const getDraftKey = (userId: string) => `user:${userId}`;

const isGradeChangeNeeded = (draft: UpdateUserRequest | null) => {
  if (!draft) return false;

  if (draft.grade === 0) return true;

  if (!draft.schoolType) return false;

  return draft.grade > MAX_GRADE_BY_SCHOOL_TYPE[draft.schoolType];
};

const getPhoneSaveError = (phone: string) => {
  if (!toPhoneDigits(phone)) return REQUIRED_PHONE_ERROR;

  return getPhoneError(phone);
};

const ignoreClick = () => undefined;

interface UserReloginDraft {
  readonly user: UpdateUserRequest;
  readonly schoolKeyword: string;
}

interface UserDetailViewProps {
  readonly userId: string;
  readonly user: UserDetail;
}

export const UserDetailView = ({ userId, user }: UserDetailViewProps) => {
  const modal = useModal();

  const { mutate: saveUser, isPending: isSaving } = useUpdateUser(userId);

  const draftKey = getDraftKey(userId);

  const [restoredDraft] = useState(() => readReloginDraft<UserReloginDraft>(draftKey));
  const [draft, setDraft] = useState(restoredDraft?.user ?? null);
  const [schoolKeyword, setSchoolKeyword] = useState(restoredDraft?.schoolKeyword ?? '');
  const [isSchoolSearchOpen, setSchoolSearchOpen] = useState(false);
  const [showInvalid, setShowInvalid] = useState(false);

  const initialDraft: UpdateUserRequest = {
    ...user,
    phone: formatPhone(user.phone),
    schoolType: inferSchoolType(user.school),
  };
  const isEditing = draft !== null;
  const needsGradeChange = isGradeChangeNeeded(draft);

  const { isDirty, guard } = useUnsavedChanges({
    value: draft ?? initialDraft,
    initial: initialDraft,
    enabled: isEditing,
  });

  useKeepDraftForRelogin(draftKey, draft && { user: draft, schoolKeyword });

  const handleEdit = () => {
    setDraft(initialDraft);
  };

  const handleCancel = () => {
    setSchoolKeyword('');
    setShowInvalid(false);
    setDraft(null);
  };

  const handleChange = (patch: Partial<UpdateUserRequest>) => {
    setDraft((previous) => previous && { ...previous, ...patch });
  };

  const handleSchoolSearchOpen = () => {
    setSchoolSearchOpen(true);
  };

  const handleSchoolSearchClose = () => {
    setSchoolKeyword('');
    setSchoolSearchOpen(false);
  };

  const handleSchoolSelect = ({ schoolName, schoolType }: School) => {
    setDraft((previous) => previous && {
      ...previous,
      school: schoolName,
      schoolType: schoolType === 'OTHER' ? null : schoolType,
      grade: schoolName === previous.school ? previous.grade : 0,
    });

    handleSchoolSearchClose();
  };

  const handleSaveError = (error: unknown) => {
    openFailureNotice(modal, {
      title: SAVE_FAILURE_TITLE,
      subtitle: getApiErrorMessage(error, SAVE_FAILURE_MESSAGE),
    });
  };

  const handleSave = () => {
    if (!draft || isSaving || needsGradeChange) return;

    const phoneError = getPhoneSaveError(draft.phone);
    if (phoneError) {
      setShowInvalid(true);
      openInputCheckNotice(modal, phoneError);
      return;
    }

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
        keyword={schoolKeyword}
        onKeywordChange={setSchoolKeyword}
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
            showInvalid={showInvalid}
            onChange={handleChange}
            onSchoolClick={handleSchoolSearchOpen}
          />
        </FormFields>

        <Actions>{renderActions()}</Actions>
      </Content>

      {renderSchoolSearch()}

      <NoticeModal isOpen={modal.isOpen} config={modal.config} onClose={modal.closeModal} />

      <ConfirmModal isOpen={guard.isOpen} config={guard.config} onClose={guard.onClose} />
    </>
  );
};

export const UserDetailViewLoading = () => (
  <Content inert>
    <UserDetailFieldsSkeleton />

    <Actions>
      <CancelButton content="취소" onClick={ignoreClick} />

      <ActionButton content="저장" onClick={ignoreClick} />
    </Actions>
  </Content>
);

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
