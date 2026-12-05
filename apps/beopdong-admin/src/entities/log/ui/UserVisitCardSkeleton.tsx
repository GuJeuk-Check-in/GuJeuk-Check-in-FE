import { SkeletonCard } from '@shared/ui';
import { UserVisitCard } from './UserVisitCard';

const PLACEHOLDER = { id: 0, name: '이름', purposes: ['이용대장'], visitDate: '2026-01-01' };

const noop = () => undefined;

export const UserVisitCardSkeleton = () => (
  <SkeletonCard>
    <UserVisitCard visit={PLACEHOLDER} onDelete={noop} />
  </SkeletonCard>
);
