import styled from '@emotion/styled';
import { adminTokens } from '@center/tokens';

export const LoadingView = () => <Message role="status">불러오는 중입니다.</Message>;

const Message = styled.p`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  color: ${({ theme }) => adminTokens(theme).colors.text};
  font-size: 1.25rem;
`;
