import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useCreateVisitList } from '@features/log/create-visit-list';
import { getVisitPurposeOptions } from '@entities/purpose';
import { readReloginDraft, useKeepDraftForRelogin } from '@shared/lib/reloginDraft';
import { useUnsavedChanges } from '@shared/lib/useUnsavedChanges';

import { ActionButton, ActionButtons, CancelButton } from '@shared/ui';
import { ConfirmModal } from '@shared/ui/ConfirmModal';
import { NoticeModal } from '@shared/ui/NoticeModal';

import { getVisitFormVariant } from '../model/getVisitFormVariant';
import { useVisitSubmission } from '../model/useVisitSubmission';
import { createVisitFormData, type VisitFormData } from '../model/visitForm';
import { VisitFormFields } from './VisitFormFields';

const DRAFT_KEY = 'visit-create';
const LIST_PATH = '/log';

const getInitialFormData = () =>
  readReloginDraft<VisitFormData>(DRAFT_KEY) ?? createVisitFormData();

interface VisitFormProps {
  readonly purposeNames: readonly string[];
  readonly isLoading?: boolean;
}

export const VisitForm = ({ purposeNames, isLoading = false }: VisitFormProps) => {
  const navigate = useNavigate();

  const { mutateAsync: createVisit } = useCreateVisitList();

  const [formData, setFormData] = useState(getInitialFormData);
  const [createdValue, setCreatedValue] = useState<VisitFormData | null>(null);

  const variant = getVisitFormVariant(formData.age);
  const purposeOptions = getVisitPurposeOptions(variant, purposeNames);
  const isCreated = createdValue !== null;

  const handleChange = (next: VisitFormData) => {
    const nextVariant = getVisitFormVariant(next.age);
    const nextOptions = getVisitPurposeOptions(nextVariant, purposeNames);
    const purposes = next.purposes.filter((purpose) => nextOptions.includes(purpose));

    setFormData({ ...next, purposes });
  };

  const handleCreate = async (value: VisitFormData) => {
    await createVisit({ ...value, variant });

    setCreatedValue(value);
  };

  const handleCancel = () => {
    navigate(LIST_PATH);
  };

  const modal = useVisitSubmission(formData, '등록', variant, handleCreate);

  const { isDirty, guard } = useUnsavedChanges({
    value: formData,
    initial: createdValue ?? createVisitFormData(),
  });

  useKeepDraftForRelogin(DRAFT_KEY, isDirty ? formData : null);

  const handleAdd = () => {
    if (isLoading) return;

    modal.handleSubmit();
  };

  useEffect(() => {
    if (!isCreated) return;

    navigate(LIST_PATH);
  }, [isCreated, navigate]);

  return (
    <>
      <VisitFormFields
        value={formData}
        onChange={handleChange}
        purposeOptions={purposeOptions}
        variant={variant}
        allowNullAge={false}
        disabled={modal.isSubmitting || isLoading}
        showInvalid={modal.showInvalid}
        hidePlaceholders={isLoading}
      >
        <ActionButtons>
          <CancelButton content="취소" onClick={handleCancel} />

          <ActionButton
            content="추가"
            onClick={handleAdd}
            disable={modal.isSubmitting || isCreated}
          />
        </ActionButtons>
      </VisitFormFields>

      <NoticeModal isOpen={modal.isOpen} config={modal.config} onClose={modal.closeModal} />

      <ConfirmModal isOpen={guard.isOpen} config={guard.config} onClose={guard.onClose} />
    </>
  );
};
