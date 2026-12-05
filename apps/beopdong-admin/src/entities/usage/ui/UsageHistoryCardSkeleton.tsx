import { SkeletonCard } from '@shared/ui';
import { UsageHistoryCard } from './UsageHistoryCard';

const PLACEHOLDER = {
  id: 0,
  name: '이름',
  detail: '01번',
  purposeName: '이용대장',
  startTime: '10:00',
  endTime: '11:00',
  visitDate: '2026-01-01',
};

const noop = () => undefined;

export const UsageHistoryCardSkeleton = () => (
  <SkeletonCard>
    <UsageHistoryCard record={PLACEHOLDER} onDelete={noop} />
  </SkeletonCard>
);
