import type { ReactNode } from 'react';
import styled from '@emotion/styled';
import { LoadingSpinner } from '../SpinnerMessage';

const SKELETON_COUNT = 3;

interface NextPageLoadingProps {
  readonly skeleton: ReactNode;
  readonly label: string;
  readonly gap?: string;
}

export const NextPageLoading = ({ skeleton, label, gap = '1.5rem' }: NextPageLoadingProps) => (
  <>
    <Skeletons aria-hidden="true" style={{ gap, marginTop: gap }}>
      {Array.from({ length: SKELETON_COUNT }, (_, index) => (
        <li key={index}>{skeleton}</li>
      ))}
    </Skeletons>
    <Spinner role="status" aria-label={label}>
      <LoadingSpinner />
    </Spinner>
  </>
);

const Skeletons = styled.ul`
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Spinner = styled.div`
  display: flex;
  justify-content: center;
  padding: 3rem 0;
`;
