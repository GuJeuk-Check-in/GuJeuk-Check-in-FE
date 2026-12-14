import styled from '@emotion/styled';
import { IoClose } from 'react-icons/io5';
import { adminTokens } from '@center/tokens';
import { Shimmer, SKELETON_COLORS } from '@shared/ui';
import { Container, CardContent, Info, Meta, Divider, RightSection } from './usageHistoryLayout';

export const UsageHistoryCardSkeleton = () => (
  <SkeletonContainer aria-hidden="true">
    <CardContent>
      <Info>
        <User />
        <Purpose />
      </Info>
      <Meta>
        <UsedTime />
        <Divider />
        <VisitDate />
      </Meta>
    </CardContent>
    <RightSection>
      <Close>
        <IoClose size="28px" />
      </Close>
    </RightSection>
  </SkeletonContainer>
);

const SkeletonContainer = styled(Container)`
  cursor: default;
  pointer-events: none;
  user-select: none;
`;

const User = styled(Shimmer)`
  width: 258px;
  max-width: 100%;
  height: 24px;
  background-color: ${SKELETON_COLORS.medium};
`;

const Purpose = styled(Shimmer)`
  width: 52px;
  height: 36px;
  background-color: ${SKELETON_COLORS.dark};
`;

const UsedTime = styled(Shimmer)`
  width: 204px;
  height: 26px;
`;

const VisitDate = styled(Shimmer)`
  width: 145px;
  height: 26px;
`;

const Close = styled.span`
  display: flex;
  color: ${({ theme }) => adminTokens(theme).colors.error};
`;
