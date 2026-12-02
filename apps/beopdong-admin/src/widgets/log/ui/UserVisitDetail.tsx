import type { ReactNode } from 'react';
import styled from '@emotion/styled';
import { DetailInput } from '@center/ui/form';
import { adminTokens } from '@center/tokens';
import { IoMdPerson } from 'react-icons/io';
import { IoLocationSharp } from 'react-icons/io5';
import { CalendarIcon, PhoneIcon } from '@shared/ui/icons';
import { MdDescription, MdOutlineAccessTime } from 'react-icons/md';
import { isAdultAge, type UserVisitDetailRecord } from '@entities/log';
import { useUpdateVisitList } from '@features/log/update-visit-list';
import { formatDateKoreanPadded } from '@center/ui/form';
import { useRef, useState } from 'react';
import { ActionButton, CancelButton, EditButton, ActionButtons, BackLink } from '@shared/ui';
import { createVisitFormData } from '../model/visitForm';
import { useVisitSubmission } from '../model/useVisitSubmission';
import { useUnsavedChanges } from '@shared/lib/useUnsavedChanges';
import { ConfirmModal } from '@shared/ui/ConfirmModal';
import { VisitFormFields } from './VisitFormFields';
import { NoticeModal } from '@shared/ui/NoticeModal';

interface UserVisitDetailProps {
  readonly visit?: UserVisitDetailRecord;
  readonly purposeOptions?: readonly string[];
  readonly statusMessage?: ReactNode;
}

const getDetailName = (visit: UserVisitDetailRecord | undefined) => {
  if (!visit) return '—';
  return visit.name?.trim() || '-';
};

export const UserVisitDetail = ({
  visit,
  purposeOptions = [],
  statusMessage,
}: UserVisitDetailProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(() => createVisitFormData(visit));
  const latestFormRef = useRef(formData);
  latestFormRef.current = formData;
  const variant = visit && isAdultAge(visit.age) ? 'adult' : 'minor';
  const { mutateAsync: updateVisit } = useUpdateVisitList();
  const modal = useVisitSubmission(formData, '수정', variant, async (value) => {
    if (!visit) return;
    await updateVisit({ id: visit.id, variant, ...value });
    if (JSON.stringify(latestFormRef.current) === JSON.stringify(value)) setIsEditing(false);
  });
  const { isDirty, guard } = useUnsavedChanges({
    value: formData,
    initial: createVisitFormData(visit),
    enabled: isEditing,
  });

  const handleEdit = () => {
    setFormData(createVisitFormData(visit));
    setIsEditing(true);
  };

  return (
    <DetailWrapper>
      <BackLink to="/log" label="방명록 목록으로" />
      {statusMessage && <StatusText role="status">{statusMessage}</StatusText>}
      {isEditing ? (
        <VisitFormFields
          value={formData}
          onChange={setFormData}
          variant={variant}
          purposeOptions={[...new Set([...purposeOptions, ...(visit?.purposes ?? [])])]}
          disabled={modal.isSubmitting}
          showInvalid={modal.showInvalid}
        >
          <ActionButtons>
            <CancelButton content="취소" onClick={() => setIsEditing(false)} />
            <ActionButton content="저장" onClick={modal.handleSubmit} disable={!isDirty || modal.isSubmitting} />
          </ActionButtons>
        </VisitFormFields>
      ) : (
        <Fields>
          <InputRow>
            <DetailInput label="이름" value={getDetailName(visit)} icon={<IoMdPerson />} />
            <DetailInput
              label="연령"
              value={visit ? (variant === 'adult' ? '성인' : `${visit.age}세`) : '—'}
              icon={<CalendarIcon />}
            />
          </InputRow>
          <DetailInput label="성별" value={visit?.gender ?? '—'} icon={<IoMdPerson />} />
          {variant === 'minor' && (
            <DetailInput label="연락처" value={visit?.phone ?? '—'} icon={<PhoneIcon />} />
          )}
          <DetailInput label="방문 시각" value={visit?.visitTime ?? '—'} icon={<MdOutlineAccessTime />} />
          <DetailInput label="이용대장" value={visit?.purposes.join(' / ') || '—'} icon={<IoLocationSharp />} />
          <DetailInput label="방문날짜" value={visit?.visitDate ? formatDateKoreanPadded(visit.visitDate) : '—'} icon={<CalendarIcon />} />
          {variant === 'adult' && (
            <DetailInput label="방문목적" value={visit?.visitPurpose || '—'} icon={<IoLocationSharp />} />
          )}
          <DetailInput label="비고사항" value={visit?.note || '—'} icon={<MdDescription />} />
          {visit && (
            <ActionButtons>
              <EditButton content="수정" onClick={handleEdit} />
            </ActionButtons>
          )}
        </Fields>
      )}
      <NoticeModal
        isOpen={modal.isOpen}
        config={modal.config}
        onClose={modal.closeModal}
      />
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
