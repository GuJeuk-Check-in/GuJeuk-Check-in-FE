import styled from '@emotion/styled';
import { adminTokens } from '@center/tokens';
import { LoadingSpinner } from './LoadingSpinner';

interface SpinnerMessageProps {
  readonly label: string;
}

export const SpinnerMessage = ({ label }: SpinnerMessageProps) => (
  <Container role="status">
    <LoadingSpinner />
    <Label>{label}</Label>
  </Container>
);

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
`;

const Label = styled.p`
  margin: 0;
  color: ${({ theme }) => adminTokens(theme).colors.text};
  font-size: 2rem;
  font-weight: 700;
`;
