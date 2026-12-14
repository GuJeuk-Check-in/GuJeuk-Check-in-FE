import styled from '@emotion/styled';
import {
  InformationContainer,
  InformationDiver,
  InformationInfoWrapper,
  InformationLeftSection,
  InformationRightSection,
} from '@center/ui/card';
import { Shimmer, SKELETON_COLORS } from '@shared/ui';

export const UserInformationCardSkeleton = () => (
  <Container aria-hidden="true">
    <InformationLeftSection>
      <School />
      <Name />
    </InformationLeftSection>
    <InformationRightSection>
      <Info>
        <Meta />
        <InformationDiver />
        <Meta />
        <InformationDiver />
        <Count />
      </Info>
    </InformationRightSection>
  </Container>
);

const Container = styled(InformationContainer)`
  cursor: default;
  pointer-events: none;
  user-select: none;
`;

const School = styled(Shimmer)`
  width: 7.625rem;
  height: 1.5rem;
  background-color: ${SKELETON_COLORS.medium};
`;

const Name = styled(Shimmer)`
  width: 4rem;
  height: 2rem;
  background-color: ${SKELETON_COLORS.dark};
`;

const Info = styled(InformationInfoWrapper)`
  align-items: center;
`;

const Meta = styled(Shimmer)`
  width: 7.25rem;
  height: 1.375rem;
`;

const Count = styled(Shimmer)`
  width: 3.75rem;
  height: 1.375rem;
`;
