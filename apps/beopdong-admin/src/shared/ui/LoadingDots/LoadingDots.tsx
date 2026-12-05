import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';

export const LoadingDots = () => <Dots aria-hidden="true" />;

const cycle = keyframes`
  0% { content: '.'; }
  33.333% { content: '..'; }
  66.667%, 100% { content: '...'; }
`;

const Dots = styled.span`
  display: inline-block;
  width: 1.5em;
  text-align: left;

  &::after {
    content: '...';
    animation: ${cycle} 1.2s step-end infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    &::after {
      animation: none;
    }
  }
`;
