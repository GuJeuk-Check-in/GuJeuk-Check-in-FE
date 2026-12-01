import { adminTokens } from '@center/tokens';
import styled from '@emotion/styled';

export const EmptyState = styled.p`
  margin: 0;
  padding: 32px;
  background: ${({ theme }) => adminTokens(theme).colors.white};
  border-radius: ${({ theme }) => adminTokens(theme).components.fieldRadius};
  color: ${({ theme }) => adminTokens(theme).colors.text};
  font-size: 20px;
  line-height: 1.6;
`;
