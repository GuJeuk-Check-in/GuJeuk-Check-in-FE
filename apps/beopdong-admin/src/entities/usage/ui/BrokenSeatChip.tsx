import styled from '@emotion/styled';
import { adminTokens, grayPalette } from '@center/tokens';

interface BrokenSeatChipProps {
  readonly seat: number;
  readonly onClick?: () => void;
}

export const BrokenSeatChip = ({ seat, onClick }: BrokenSeatChipProps) => {
  const label = String(seat).padStart(2, '0');

  return (
    <Chip
      type="button"
      role="radio"
      aria-checked={false}
      aria-label={`${label}번 고장난 좌석`}
      disabled
      onClick={onClick}
    >
      {label}
      <Slash viewBox="0 0 72 48" aria-hidden="true">
        <line x1="13" y1="45" x2="59" y2="3" />
      </Slash>
    </Chip>
  );
};

const Chip = styled.button`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 72px;
  height: 48px;
  padding: 0 16px;
  box-sizing: border-box;
  border: 1px solid ${({ theme }) => adminTokens(theme).colors.secondaryText};
  border-radius: 24px;
  background-color: ${grayPalette[100]};
  color: ${({ theme }) => adminTokens(theme).colors.secondaryText};
  font: inherit;
  font-size: 18px;
  font-weight: 500;
  cursor: not-allowed;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => adminTokens(theme).colors.primaryDark};
    outline-offset: 2px;
  }
`;

const Slash = styled.svg`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  stroke: currentColor;
  stroke-width: 1;
  pointer-events: none;
`;
