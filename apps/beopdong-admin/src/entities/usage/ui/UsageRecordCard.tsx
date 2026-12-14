import type { UsageRecord } from '../model/types';
import { UsageRecordRow } from './UsageRecordRow';
import { CardContainer } from './usageRecordLayout';

interface UsageRecordCardProps {
  records: readonly UsageRecord[];
  onEndEarly: (record: UsageRecord) => void;
}

export const UsageRecordCard = ({ records, onEndEarly }: UsageRecordCardProps) => {
  return (
    <CardContainer>
      {records.map((record) => (
        <UsageRecordRow key={record.id} record={record} onEndEarly={onEndEarly} />
      ))}
    </CardContainer>
  );
};
