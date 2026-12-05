import styled from '@emotion/styled';
import { adminTokens } from '@center/tokens';
import { MessageHint, MessageTitle, MessageView } from './MessageViewParts';

interface LoadErrorViewProps {
  readonly onRetry: () => void;
  readonly title?: string;
  readonly hint?: string;
  readonly retryLabel?: string;
}

export const LoadErrorView = ({
  onRetry,
  title = '내용을 불러올 수 없습니다',
  hint = '다시 시도해주세요',
  retryLabel = '다시 시도하기',
}: LoadErrorViewProps) => (
  <MessageView role="alert">
    <MessageTitle>{title}</MessageTitle>
    <MessageHint>
      {hint}
      <RetryButton type="button" onClick={onRetry}>{retryLabel}</RetryButton>
    </MessageHint>
  </MessageView>
);

const RetryButton = styled.button`
  padding: 0;
  border: 0;
  border-bottom: 1px solid currentColor;
  background: transparent;
  color: ${({ theme }) => adminTokens(theme).colors.primaryDark};
  font-size: 0.8125rem;
  font-weight: 700;
  cursor: pointer;
`;
