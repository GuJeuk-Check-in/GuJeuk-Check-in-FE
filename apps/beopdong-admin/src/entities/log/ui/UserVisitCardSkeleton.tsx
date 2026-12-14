import styled from '@emotion/styled';
import { IoClose } from 'react-icons/io5';
import { adminTokens } from '@center/tokens';
import { Shimmer, SKELETON_COLORS } from '@shared/ui';
import { Container, CardContent, LeftSection, RightSection } from './userVisitLayout';

export const UserVisitCardSkeleton = () => (
  <SkeletonContainer aria-hidden="true">
    <CardContent>
      <LeftSection>
        <Name />
        <Purposes />
      </LeftSection>
      <DateBar />
    </CardContent>
    <RightSection>
      <CheckOut data-check-out />
      <Close>
        <IoClose size="1.8rem" />
      </Close>
    </RightSection>
  </SkeletonContainer>
);

const SkeletonContainer = styled(Container)`
  cursor: default;
  pointer-events: none;
  user-select: none;

  div:first-of-type > &,
  div:nth-of-type(2) > & {
    [data-check-out] {
      display: block;
    }
  }
`;

const Name = styled(Shimmer)`
  width: 5.5rem;
  height: 2rem;
  background-color: ${SKELETON_COLORS.dark};
`;

const Purposes = styled(Shimmer)`
  width: 9rem;
  height: 2.125rem;
`;

const DateBar = styled(Shimmer)`
  width: 9rem;
  height: 1.5rem;
`;

const CheckOut = styled.span`
  display: none;
  width: 8.5rem;
  height: 3.25rem;
  box-sizing: border-box;
  border: 0.1875rem solid ${({ theme }) => adminTokens(theme).colors.error};
  border-radius: 1.75rem;
  background-color: rgba(220, 53, 69, 0.18);
`;

const Close = styled.span`
  display: flex;
  color: ${({ theme }) => adminTokens(theme).colors.error};
`;
