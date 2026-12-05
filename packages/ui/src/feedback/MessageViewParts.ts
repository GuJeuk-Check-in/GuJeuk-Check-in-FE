import styled from '@emotion/styled';

export const MessageView = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  text-align: center;
`;

export const MessageTitle = styled.p`
  margin: 0;
  color: #333333;
  font-size: 1.75rem;
  font-weight: 700;
`;

export const MessageHint = styled.p`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  color: #666666;
  font-size: 0.9375rem;
`;
