import type { ReactNode } from 'react';
import styled from '@emotion/styled';

interface SkeletonCardProps {
  readonly children: ReactNode;
}

export const SkeletonCard = ({ children }: SkeletonCardProps) => (
  <Shell aria-hidden="true" inert>
    {children}
  </Shell>
);

const Shell = styled.div`
  pointer-events: none;
  user-select: none;

  & > * * {
    visibility: hidden;
  }
`;
