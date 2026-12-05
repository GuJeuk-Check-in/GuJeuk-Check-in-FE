import styled from '@emotion/styled';
import { adminTokens } from '@center/tokens';
import { IoChevronBack, IoChevronForward } from 'react-icons/io5';

interface PaginationProps {
  readonly label: string;
  readonly page: number;
  readonly totalPages: number;
  readonly onChange: (page: number) => void;
  readonly className?: string;
}

const PAGE_GROUP_SIZE = 5;

export const Pagination = ({ label, page, totalPages, onChange, className }: PaginationProps) => {
  const groupStart = Math.floor(page / PAGE_GROUP_SIZE) * PAGE_GROUP_SIZE;
  const groupEnd = Math.min(groupStart + PAGE_GROUP_SIZE, totalPages);
  const pages = Array.from({ length: Math.max(groupEnd - groupStart, 0) }, (_, index) => groupStart + index);

  return (
    <Container className={className} aria-label={label}>
      <PageButton type="button" aria-label="이전 페이지" disabled={page <= 0} onClick={() => onChange(page - 1)}>
        <IoChevronBack aria-hidden="true" />
      </PageButton>
      {pages.map((item) => (
        <PageButton
          key={item}
          type="button"
          aria-label={`${item + 1} 페이지`}
          aria-current={item === page ? 'page' : undefined}
          onClick={() => {
            if (item !== page) onChange(item);
          }}
        >
          {item + 1}
        </PageButton>
      ))}
      {groupEnd < totalPages && (
        <PageButton type="button" aria-label="다음 페이지 묶음" onClick={() => onChange(groupEnd)}>
          ...
        </PageButton>
      )}
      <PageButton type="button" aria-label="다음 페이지" disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)}>
        <IoChevronForward aria-hidden="true" />
      </PageButton>
    </Container>
  );
};

const Container = styled.nav`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 0.5rem;
`;

const PageButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2.5rem;
  height: 2.5rem;
  padding: 0 0.5rem;
  border: 0;
  border-radius: 1.25rem;
  background: transparent;
  color: ${({ theme }) => adminTokens(theme).colors.black};
  font: inherit;
  font-size: 1.25rem;
  font-weight: 700;
  cursor: pointer;

  &[aria-current='page'] {
    background: ${({ theme }) => adminTokens(theme).colors.white};
  }

  &:focus-visible {
    outline: 0.125rem solid currentColor;
    outline-offset: 0.125rem;
  }

  &:disabled {
    opacity: 0.4;
    cursor: default;
  }
`;
