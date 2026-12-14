import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { SKELETON_COLORS } from './skeletonColors';

const sweep = keyframes`
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(100%);
  }
`;

export const Shimmer = styled.span`
  position: relative;
  display: block;
  overflow: hidden;
  border-radius: 0.25rem;
  background-color: ${SKELETON_COLORS.light};

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.65), transparent);
    animation: ${sweep} 1.4s ease-in-out infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    &::after {
      animation: none;
    }
  }
`;
