import { SkeletonCard } from '@shared/ui';
import { UsageRecordCard } from './UsageRecordCard';

const PLACEHOLDER = [
  {
    id: 0,
    name: '이름',
    detail: '01번',
    purposeName: '이용대장',
    startTime: '10:00',
    endTime: '11:00',
    purposeRemainTime: 30,
  },
];

const noop = () => undefined;

export const UsageRecordCardSkeleton = () => (
  <SkeletonCard>
    <UsageRecordCard records={PLACEHOLDER} onEndEarly={noop} />
  </SkeletonCard>
);
