import { RecordCardContent, RecordContainer, RecordDivider, RecordRightSection } from '@center/ui/card';
import styled from '@emotion/styled';
import { adminTokens } from '@center/tokens';

export const Container = styled(RecordContainer)`
  min-height: 0;
  gap: 12px;
  padding-top: 24px;
  padding-bottom: 24px;
`;

export const CardContent = styled(RecordCardContent)`
  gap: 16px 32px;
`;

export const Info = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
`;

export const Meta = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 24px;
  color: ${({ theme }) => adminTokens(theme).colors.secondaryText};
`;

export const Divider = styled(RecordDivider)`
  height: 16px;
`;

export const RightSection = styled(RecordRightSection)`
  width: auto;
  align-self: center;
  margin-left: 0;
`;
