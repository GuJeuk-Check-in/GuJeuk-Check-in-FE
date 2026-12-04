import { useRef, useState } from 'react';
import styled from '@emotion/styled';
import { IoMdPerson } from 'react-icons/io';
import { IoLocationSharp } from 'react-icons/io5';
import { MdDescription, MdOutlineAccessTime } from 'react-icons/md';

import { adminTokens } from '@center/tokens';
import { DetailInput, formatDateKoreanPadded } from '@center/ui/form';
import { Modal } from '@center/ui/modal';

import { isAdultAge, type UserVisitDetailRecord } from '@entities/log';
import { useUpdateVisitList } from '@features/log/update-visit-list';
import { readReloginDraft, useKeepDraftForRelogin } from '@shared/lib/reloginDraft';
import { useUnsavedChanges } from '@shared/lib/useUnsavedChanges';

import { ActionButton, ActionButtons, BackLink, CancelButton, EditButton } from '@shared/ui';
import { ConfirmModal } from '@shared/ui/ConfirmModal';
import { CalendarIcon, PhoneIcon } from '@shared/ui/icons';

import { useVisitSubmission } from '../model/useVisitSubmission';
import { createVisitFormData, type VisitFormData } from '../model/visitForm';
import { VisitFormFields } from './VisitFormFields';

const LIST_PATH = '/log';
const EMPTY_VALUE = '—';

const getDraftKey = (visitId?: number) => `visit:${visitId}`;

const getDetailName = (visit: UserVisitDetailRecord | undefined) => {
  if (!visit) return EMPTY_VALUE;

  return visit.name?.trim() || '-';
};

const getDetailAge = (visit: UserVisitDetailRecord | undefined) => {
  if (!visit) return EMPTY_VALUE;

  if (isAdultAge(visit.age)) return '성인';

  return `${visit.age}세`;
};

const isSameFormData = (first: VisitFormData, second: VisitFormData) =>
  JSON.stringify(first) === JSON.stringify(second);

interface UserVisitDetailProps {
  readonly visit?: UserVisitDetailRecord;
  readonly purposeOptions?: readonly string[];
  readonly statusMessage?: string | null;
}

export const UserVisitDetail = ({
  visit,
  purposeOptions = [],
  statusMessage,
}: UserVisitDetailProps) => {
  const { mutateAsync: updateVisit } = useUpdateVisitList();

  const draftKey = getDraftKey(visit?.id);

  const [restoredDraft] = useState(() => readReloginDraft<VisitFormData>(draftKey));
  const [isEditing, setIsEditing] = useState(restoredDraft !== null);
  const [formData, setFormData] = useState(() => restoredDraft ?? createVisitFormData(visit));

  const latestFormRef = useRef(formData);

  latestFormRef.current = formData;

  const variant = visit && isAdultAge(visit.age) ? 'adult' : 'minor';
  const editPurposeOptions = [...new Set([...purposeOptions, ...(visit?.purposes ?? [])])];

  const handleEdit = () => {
    setFormData(createVisitFormData(visit));
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const handleUpdate = async (value: VisitFormData) => {
    if (!visit) return;

    await updateVisit({ id: visit.id, variant, ...value });

    if (!isSameFormData(latestFormRef.current, value)) return;

    setIsEditing(false);
  };

  const modal = useVisitSubmission(formData, '수정', variant, handleUpdate);

  const { isDirty, guard } = useUnsavedChanges({
    value: formData,
    initial: createVisitFormData(visit),
    enabled: isEditing,
  });

  useKeepDraftForRelogin(draftKey, isEditing ? formData : null);

  const renderEditForm = () => (
    <VisitFormFields
      value={formData}
      onChange={setFormData}
      variant={variant}
      purposeOptions={editPurposeOptions}
      disabled={modal.isSubmitting}
      showInvalid={modal.showInvalid}
    >
      <ActionButtons>
        <CancelButton content="취소" onClick={handleCancel} />

        <ActionButton
          content="저장"
          onClick={modal.handleSubmit}
          disable={!isDirty || modal.isSubmitting}
        />
      </ActionButtons>
    </VisitFormFields>
  );

  const renderDetail = () => (
    <Fields>
      <InputRow>
        <DetailInput label="이름" value={getDetailName(visit)} icon={<IoMdPerson />} />

        <DetailInput label="연령" value={getDetailAge(visit)} icon={<CalendarIcon />} />
      </InputRow>

      <DetailInput label="성별" value={visit?.gender ?? EMPTY_VALUE} icon={<IoMdPerson />} />

      {variant === 'minor' && (
        <DetailInput label="연락처" value={visit?.phone ?? EMPTY_VALUE} icon={<PhoneIcon />} />
      )}

      <DetailInput
        label="방문 시각"
        value={visit?.visitTime ?? EMPTY_VALUE}
        icon={<MdOutlineAccessTime />}
      />

      <DetailInput
        label="이용대장"
        value={visit?.purposes.join(' / ') || EMPTY_VALUE}
        icon={<IoLocationSharp />}
      />

      <DetailInput
        label="방문날짜"
        value={visit?.visitDate ? formatDateKoreanPadded(visit.visitDate) : EMPTY_VALUE}
        icon={<CalendarIcon />}
      />

      {variant === 'adult' && (
        <DetailInput
          label="방문목적"
          value={visit?.visitPurpose || EMPTY_VALUE}
          icon={<IoLocationSharp />}
        />
      )}

      <DetailInput label="비고사항" value={visit?.note || EMPTY_VALUE} icon={<MdDescription />} />

      {visit && (
        <ActionButtons>
          <EditButton content="수정" onClick={handleEdit} />
        </ActionButtons>
      )}
    </Fields>
  );

  return (
    <DetailWrapper>
      <BackLink to={LIST_PATH} label="방명록 목록으로" />

      {statusMessage && <StatusText role="status">{statusMessage}</StatusText>}

      {isEditing ? renderEditForm() : renderDetail()}

      <Modal isOpen={modal.isOpen} config={modal.config} onClose={modal.closeModal} />

      <ConfirmModal isOpen={guard.isOpen} config={guard.config} onClose={guard.onClose} />
    </DetailWrapper>
  );
};

const DetailWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
  min-width: 0;
`;

const StatusText = styled.p`
  margin: 0;
  color: ${({ theme }) => adminTokens(theme).colors.secondaryText};
  font-size: 1rem;
  line-height: 1.6;
`;

const Fields = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  width: 100%;
  min-width: 0;
`;

const InputRow = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.25rem;

  @media (max-width: 40rem) {
    grid-template-columns: minmax(0, 1fr);
  }
`;
