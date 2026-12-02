import { adminTokens } from '@center/tokens';
import styled from '@emotion/styled';
import { LoadingDots } from '../LoadingDots';

interface RetryNoticeProps {
  readonly message: string;
  readonly isRetrying: boolean;
  readonly onRetry: () => void;
}

export const RetryNotice = ({ message, isRetrying, onRetry }: RetryNoticeProps) => (
  <Notice>
    <Message role="alert">{message}</Message>
    <RetryButton type="button" onClick={onRetry} disabled={isRetrying}>
      {isRetrying ? (
        <>
          불러오는 중
          <LoadingDots />
        </>
      ) : (
        '다시 시도'
      )}
    </RetryButton>
  </Notice>
);

const Notice = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 32px;
  background: ${({ theme }) => adminTokens(theme).colors.white};
  border: 1px solid ${({ theme }) => adminTokens(theme).colors.cardBorder};
  border-radius: ${({ theme }) => adminTokens(theme).components.fieldRadius};
`;

const Message = styled.p`
  margin: 0;
  color: ${({ theme }) => adminTokens(theme).colors.text};
  font-size: 16px;
  line-height: 1.6;
`;

const RetryButton = styled.button`
  min-width: 120px;
  height: 40px;
  padding: 0 20px;
  border: 1px solid ${({ theme }) => adminTokens(theme).colors.cardBorder};
  border-radius: 32px;
  background: ${({ theme }) => adminTokens(theme).colors.white};
  color: ${({ theme }) => adminTokens(theme).colors.primaryDark};
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;

  &:disabled {
    cursor: default;
    opacity: 0.6;
  }
`;
