import styled from '@emotion/styled';
import { Shimmer, SKELETON_COLORS } from '@shared/ui';
import { OutlineDangerButton } from '@shared/ui/Button';
import { Row, Info, Time, Divider, CardContainer } from './usageRecordLayout';

interface UsageRecordCardSkeletonProps {
  readonly rowCount: number;
}

export const UsageRecordCardSkeleton = ({ rowCount }: UsageRecordCardSkeletonProps) => (
  <Container aria-hidden="true">
    {Array.from({ length: rowCount }, (_, index) => (
      <Row key={index}>
        <Info>
          <User />
          <Purpose />
        </Info>
        <Time>
          <UsedTime />
          <Divider />
          <RemainTime />
        </Time>
        <EndEarly as="span" />
      </Row>
    ))}
  </Container>
);

const Container = styled(CardContainer)`
  pointer-events: none;
  user-select: none;
`;

const User = styled(Shimmer)`
  width: 104px;
  height: 24px;
  background-color: ${SKELETON_COLORS.medium};
`;

const Purpose = styled(Shimmer)`
  width: 104px;
  height: 36px;
  background-color: ${SKELETON_COLORS.dark};
`;

const UsedTime = styled(Shimmer)`
  width: 204px;
  height: 26px;
`;

const RemainTime = styled(Shimmer)`
  width: 128px;
  height: 26px;
`;

const EndEarly = styled(OutlineDangerButton)`
  cursor: default;
`;
