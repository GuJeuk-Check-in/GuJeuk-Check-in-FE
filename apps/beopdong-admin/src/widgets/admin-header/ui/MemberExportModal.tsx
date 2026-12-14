import { useState } from 'react';
import { LuUpload } from 'react-icons/lu';
import { DatePickerField, formatDateToISOString } from '@center/ui/form';

import { FormModal } from '@shared/ui/FormModal';

import { ExportDateSection } from './ExportDateSection';
import { EXPORT_MIN_YEAR, getExportMaxDate } from './exportDateRange';

interface MemberExportModalProps {
  readonly onConfirm: (yearMonth: string) => void;
  readonly onClose: () => void;
}

export const MemberExportModal = ({ onConfirm, onClose }: MemberExportModalProps) => {
  const [today] = useState(() => new Date());
  const [date, setDate] = useState(() => formatDateToISOString(today));

  const handleConfirm = () => onConfirm(date.slice(0, 7));

  return (
    <FormModal
      closeOnBackdrop
      icon={<LuUpload aria-hidden="true" />}
      title="회원 정보를 모두 다운받을 수 있어요"
      subtitle="회원 엑셀 추출"
      onConfirm={handleConfirm}
      onClose={onClose}
    >
      <ExportDateSection>
        <DatePickerField label="내려받을 연월" precision="month" minYear={EXPORT_MIN_YEAR} maxDate={getExportMaxDate(today)} value={date} onChange={setDate} />
      </ExportDateSection>
    </FormModal>
  );
};
