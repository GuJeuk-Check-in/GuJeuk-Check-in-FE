import { adminTokens } from '@center/tokens';
import styled from '@emotion/styled';
import { MdClear, MdSearch } from 'react-icons/md';

export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  placeholder?: string;
  variant?: 'default' | 'pill';
}

export const SearchBar = ({
  value,
  onChange,
  onClear,
  placeholder = '검색',
  variant = 'default',
}: SearchBarProps) => {
  const pill = variant === 'pill';

  return (
    <SearchContainer $pill={pill}>
      <SearchIconWrapper $pill={pill}>
        <MdSearch size={24} />
      </SearchIconWrapper>

      <SearchInput
        $pill={pill}
        type="text"
        placeholder={placeholder}
        aria-label={placeholder || '검색'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <ClearButton $pill={pill} type="button" onClick={onClear} aria-label="검색 초기화">
          <MdClear size={20} />
        </ClearButton>
      )}
    </SearchContainer>
  );
};

const SearchContainer = styled.div<{ $pill: boolean }>`
  position: relative;
  min-width: 12.5rem;
  width: 100%;
  height: ${({ $pill }) => ($pill ? '3.25rem' : '3.75rem')};
`;

const SearchIconWrapper = styled.div<{ $pill: boolean }>`
  position: absolute;
  ${({ $pill }) => ($pill ? 'right: 1.375rem' : 'left: 1rem')};
  top: 50%;
  transform: translateY(-50%);
  color: ${({ $pill, theme }) => ($pill ? adminTokens(theme).colors.primary : '#2e2e2e')};
  display: flex;
  align-items: center;
  pointer-events: none;
`;

const SearchInput = styled.input<{ $pill: boolean }>`
  width: 100%;
  height: 100%;
  padding: 0 0 0 3rem;
  border-radius: 16px;
  font-size: 1.125rem;
  color: ${({ theme }) => adminTokens(theme).colors.text};
  background-color: #fff;
  box-sizing: border-box;
  border: none;
  box-shadow: 0 6px 10px rgb(0 0 0 0 0.08);

  &::placeholder {
    color: #999;
  }

  &:focus {
    outline: none;
    border-color: ${({ theme }) => adminTokens(theme).colors.text};
    box-shadow: 0 0 0 2px rgba(46, 46, 50, 0.1);
  }

  ${({ $pill, theme }) => $pill && `
    padding: 0 6rem 0 1.75rem;
    border: 2px solid color-mix(in srgb, ${adminTokens(theme).colors.primary} 25%, white);
    border-radius: 999px;
    background-color: #fafaff;
    font-size: 0.875rem;

    &:placeholder-shown {
      padding-right: 3.5rem;
    }

    &:focus {
      border-color: ${adminTokens(theme).colors.primary};
    }
  `}
`;

const ClearButton = styled.button<{ $pill: boolean }>`
  position: absolute;
  right: ${({ $pill }) => ($pill ? '3.25rem' : '0.5rem')};
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  color: #999;
  padding: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    color: ${({ theme }) => adminTokens(theme).colors.text};
  }
`;
