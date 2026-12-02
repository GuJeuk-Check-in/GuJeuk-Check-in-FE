import styled from '@emotion/styled';
import { adminTokens } from '@center/tokens';
import { LoadingDots } from '../LoadingDots';

export const LoadingView = () => (
  <Message role="status">
    <span>
      불러오는 중입니다
      <LoadingDots />
    </span>
  </Message>
);

const Message = styled.p`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  color: ${({ theme }) => adminTokens(theme).colors.text};
  font-size: 1.25rem;
`;
