import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { adminTokens } from '@center/tokens';

const SPOKE_COUNT = 12;

export const LoadingSpinner = ({ className }: { readonly className?: string }) => (
  <Spinner className={className} viewBox="0 0 40 40" aria-hidden="true">
    {Array.from({ length: SPOKE_COUNT }, (_, index) => (
      <line
        key={index}
        x1="20"
        y1="3.5"
        x2="20"
        y2="7.5"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeOpacity={0.25 + (0.75 * index) / (SPOKE_COUNT - 1)}
        transform={`rotate(${index * (360 / SPOKE_COUNT)} 20 20)`}
      />
    ))}
  </Spinner>
);

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

const Spinner = styled.svg`
  width: 3.875rem;
  height: 3.875rem;
  color: ${({ theme }) => adminTokens(theme).colors.black};
  animation: ${spin} 1s steps(12) infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;
