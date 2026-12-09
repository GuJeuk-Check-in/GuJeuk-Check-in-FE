import styled from '@emotion/styled';
import { adminTokens } from '@center/tokens';
import { FaCheck } from 'react-icons/fa6';

import { BrokenSeatChip } from './BrokenSeatChip';

interface UsageSeatChipsProps {
  readonly seatCount: number;
  readonly selected: number;
  readonly disabledSeats?: readonly number[];
  readonly savedSeat?: number;
  readonly onSelect: (seat: number) => void;
  readonly disabled?: boolean;
}

const toSeats = (seatCount: number) => Array.from({ length: seatCount }, (_, index) => index + 1);

const formatSeat = (seat: number) => String(seat).padStart(2, '0');

export const UsageSeatChips = ({ seatCount, selected, onSelect, disabledSeats, savedSeat, disabled = false }: UsageSeatChipsProps) => {
  const seats = toSeats(seatCount);
  const isSeatsLoaded = disabledSeats !== undefined;

  const renderSeat = (seat: number) => {
    const isSelected = seat === selected;
    const isUnavailable = disabledSeats?.includes(seat) === true && seat !== savedSeat;

    if (isUnavailable) {
      return <BrokenSeatChip key={seat} seat={seat} />;
    }

    return (
      <Chip
        key={seat}
        type="button"
        role="radio"
        disabled={disabled || !isSeatsLoaded}
        aria-checked={isSelected}
        $active={isSelected}
        onClick={() => onSelect(seat)}
      >
        {isSelected && <FaCheck size="12px" aria-hidden="true" />}
        {formatSeat(seat)}
      </Chip>
    );
  };

  return (
    <Container>
      <Heading id="usage-seat-heading">좌석</Heading>
      <Chips role="radiogroup" aria-labelledby="usage-seat-heading">
        {seats.map(renderSeat)}
      </Chips>
    </Container>
  );
};

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Heading = styled.h2`
  margin: 0;
  color: ${({ theme }) => adminTokens(theme).colors.text};
  font-size: ${({ theme }) => adminTokens(theme).typography.input};
  font-weight: 500;
`;

const Chips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
`;

const Chip = styled.button<{ $active: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-width: 72px;
  height: 48px;
  padding: 0 16px;
  box-sizing: border-box;
  border: 1px solid ${({ theme, $active }) => $active
    ? adminTokens(theme).colors.primary
    : adminTokens(theme).colors.secondaryText};
  border-radius: 24px;
  background-color: ${({ theme, $active }) => $active
    ? adminTokens(theme).colors.primaryLight
    : adminTokens(theme).colors.white};
  color: ${({ theme, $active }) => $active
    ? adminTokens(theme).colors.primaryDark
    : adminTokens(theme).colors.secondaryText};
  font: inherit;
  font-size: 18px;
  font-weight: ${({ $active }) => ($active ? 600 : 500)};
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => adminTokens(theme).colors.primaryDark};
    outline-offset: 2px;
  }
`;
