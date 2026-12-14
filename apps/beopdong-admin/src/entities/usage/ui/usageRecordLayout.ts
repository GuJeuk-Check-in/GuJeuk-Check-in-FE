import { RecordContainer, RecordDivider } from '@center/ui/card';
import { adminTokens } from '@center/tokens';
import styled from '@emotion/styled';

export const Row = styled.div`
  display: grid;
  grid-template-columns: 176px minmax(0, 1fr) auto;
  align-items: center;
  gap: 24px;
  padding: 12px 0;

  @media (max-width: 896px) {
    grid-template-columns: minmax(0, 1fr) auto;

    & > :nth-of-type(2) {
      grid-column: 1 / -1;
      grid-row: 2;
    }
  }
`;

export const Info = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
`;

export const Time = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 24px;
  color: ${({ theme }) => adminTokens(theme).colors.secondaryText};
`;

export const Divider = styled(RecordDivider)`
  height: 16px;
`;

export const CardContainer = styled(RecordContainer)`
  min-height: 0;
  flex-direction: column;
  align-items: stretch;
  justify-content: flex-start;
  gap: 24px;
  padding-top: 24px;
  padding-bottom: 24px;
  cursor: default;
`;
