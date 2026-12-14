import { RecordCardContent, RecordContainer, RecordLeftSection, RecordRightSection } from '@center/ui/card';
import styled from '@emotion/styled';

export const Container = styled(RecordContainer)`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 0.75rem;
`;

export const CardContent = styled(RecordCardContent)`
  width: 100%;
`;

export const LeftSection = styled(RecordLeftSection)`
  flex: 1;
  flex-wrap: wrap;
`;

export const RightSection = styled(RecordRightSection)`
  gap: 0.75rem;
  margin-left: 1.5rem;
  width: auto;
  align-self: center;
`;
