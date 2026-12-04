import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ActionButton, ActionButtons, CancelButton } from '@shared/ui';
import { useCreateVisitList } from '@features/log/create-visit-list';
import { getVisitPurposeOptions } from '@entities/purpose';
import { getVisitFormVariant } from '../model/getVisitFormVariant';
import { createVisitFormData, type VisitFormData } from '../model/visitForm';
import { useVisitSubmission } from '../model/useVisitSubmission';
import { useUnsavedChanges } from '@shared/lib/useUnsavedChanges';
import { ConfirmModal } from '@shared/ui/ConfirmModal';
import { VisitFormFields } from './VisitFormFields';
import { NoticeModal } from '@shared/ui/NoticeModal';

interface VisitFormProps {
  readonly purposeNames: readonly string[];
  readonly isLoading?: boolean;
}

export const VisitForm = ({ purposeNames, isLoading = false }: VisitFormProps) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(() => createVisitFormData());
  const variant = getVisitFormVariant(formData.age);
  const purposeOptions = getVisitPurposeOptions(variant, purposeNames);

  const handleChange = (next: VisitFormData) => {
    const nextOptions = getVisitPurposeOptions(getVisitFormVariant(next.age), purposeNames);
    setFormData({ ...next, purposes: next.purposes.filter((purpose) => nextOptions.includes(purpose)) });
  };
  const [createdValue, setCreatedValue] = useState<VisitFormData | null>(null);
  const isCreated = createdValue !== null;
  const { mutateAsync: createVisit } = useCreateVisitList();
  const modal = useVisitSubmission(
    formData,
    '등록',
    variant,
    async (value) => {
      await createVisit({ ...value, variant });
      setCreatedValue(value);
    },
  );
  const { guard } = useUnsavedChanges({ value: formData, initial: createdValue ?? createVisitFormData() });

  useEffect(() => {
    if (isCreated) navigate('/log');
  }, [isCreated, navigate]);

  return (
    <>
      <VisitFormFields
        value={formData}
        onChange={handleChange}
        purposeOptions={purposeOptions}
        variant={variant}
        disabled={modal.isSubmitting || isLoading}
        showInvalid={modal.showInvalid}
        hidePlaceholders={isLoading}
      >
        <ActionButtons>
          <CancelButton content="취소" onClick={() => navigate('/log')} />
          <ActionButton content="추가" onClick={() => !isLoading && modal.handleSubmit()} disable={modal.isSubmitting || isCreated} />
        </ActionButtons>
      </VisitFormFields>
      <NoticeModal
        isOpen={modal.isOpen}
        config={modal.config}
        onClose={modal.closeModal}
      />
      <ConfirmModal isOpen={guard.isOpen} config={guard.config} onClose={guard.onClose} />
    </>
  );
};
