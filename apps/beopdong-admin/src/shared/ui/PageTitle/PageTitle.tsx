import styled from '@emotion/styled';
import { adminTokens } from '@center/tokens';
import type { ComponentPropsWithoutRef } from 'react';
import { Shimmer, SKELETON_COLORS } from '../Shimmer';

type PageTitleProps = Omit<ComponentPropsWithoutRef<'h1'>, 'id' | 'tabIndex'> & {
  readonly isLoading?: boolean;
};

export const PageTitle = ({ isLoading = false, children, ...props }: PageTitleProps) => (
  <Heading id="admin-page-title" tabIndex={-1} {...props}>
    {isLoading ? <TitleShimmer>{children}</TitleShimmer> : children}
  </Heading>
);

const Heading = styled.h1`
  margin: 0;
  color: ${({ theme }) => adminTokens(theme).colors.text};
  font-size: 32px;
  font-weight: 700;
  line-height: 1.4;
  overflow-wrap: anywhere;
`;

const TitleShimmer = styled(Shimmer)`
  width: fit-content;
  color: transparent;
  user-select: none;
  background-color: ${SKELETON_COLORS.title};
`;
