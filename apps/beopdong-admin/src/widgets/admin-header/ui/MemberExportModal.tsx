import { useState } from 'react';
import { LuUpload } from 'react-icons/lu';
import { DatePickerField, formatDateToISOString } from '@center/ui/form';
import { FormModal } from '@shared/ui/FormModal';
import { ExportDateSection } from './ExportDateSection';

interface MemberExportModalProps {
  readonly onConfirm: (yearMonth: string) => void;
  readonly onClose: () => void;
}

export const MemberExportModal = ({ onConfirm, onClose }: MemberExportModalProps) => {
  const [today] = useState(() => new Date());
  const [date, setDate] = useState(() => formatDateToISOString(today));

  return (
    <FormModal
      icon={<LuUpload aria-hidden="true" />}
      title="회원 정보 엑셀 추출"
      subtitle="내려받을 연도와 월을 선택해주세요"
      onConfirm={() => onConfirm(date.slice(0, 7))}
      onClose={onClose}
    >
      <ExportDateSection>
        <DatePickerField label="내려받을 연월" precision="month" maxDate={today} value={date} onChange={setDate} />
      </ExportDateSection>
    </FormModal>
  );
};
