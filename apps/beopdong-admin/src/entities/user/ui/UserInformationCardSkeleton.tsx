import { SkeletonCard } from '@shared/ui';
import { UserInformationCard } from './UserInformationCard';

const PLACEHOLDER = {
  id: 0,
  name: '이름',
  school: '학교',
  grade: 1,
  birthYMD: '2012-01-01',
  phone: '010-0000-0000',
  visitCount: 0,
};

export const UserInformationCardSkeleton = () => (
  <SkeletonCard>
    <UserInformationCard user={PLACEHOLDER} />
  </SkeletonCard>
);
