import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { adminTokens } from '@center/tokens';
import { fieldFocusStyle, invalidFieldStyle } from './fieldFocusStyle';
import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { dropdownSlideDown } from './DropdownParts';

const ROW_HEIGHT = 32;
const CURRENT_HEIGHT = 40;

interface SpinnerProps {
  readonly label: string;
  readonly showLabel?: boolean;
  readonly variant?: 'number' | 'period';
  readonly prev: string | null;
  readonly current: string;
  readonly next: string | null;
  readonly valueNow: number;
  readonly min: number;
  readonly max: number;
  readonly valueText: string;
  readonly onStep: (delta: 1 | -1) => void;
  readonly onType?: (digits: string) => void;
  readonly onEnter?: () => void;
  readonly maxDigits?: number;
}

const WHEEL_STEP_DISTANCE = 50;
const WHEEL_STEP_INTERVAL_MS = 70;

export const Spinner = ({
  label,
  showLabel = true,
  variant = 'number',
  prev,
  current,
  next,
  valueNow,
  min,
  max,
  valueText,
  onStep,
  onType,
  onEnter,
  maxDigits = 2,
}: SpinnerProps) => {
  const column = useRef<HTMLDivElement>(null);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [typed, setTyped] = useState<string | null>(null);

  const step = (delta: 1 | -1) => {
    setDirection(delta);
    setTyped(null);
    onStep(delta);
  };
  const stepForWheel = useRef(step);
  stepForWheel.current = step;

  useEffect(() => {
    const element = column.current;
    if (!element) return undefined;
    let distance = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const release = () => {
      timer = undefined;
      flushWheel();
    };
    const flushWheel = () => {
      if (Math.abs(distance) < WHEEL_STEP_DISTANCE) return;
      stepForWheel.current(distance > 0 ? 1 : -1);
      distance = 0;
      timer = setTimeout(release, WHEEL_STEP_INTERVAL_MS);
    };
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      distance += event.deltaY;
      if (timer === undefined) flushWheel();
    };
    element.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      element.removeEventListener('wheel', handleWheel);
      clearTimeout(timer);
    };
  }, []);

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      step(-1);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      step(1);
    }
  };

  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    const digits = event.target.value.replace(/\D/g, '').slice(-maxDigits);
    setTyped(digits.length >= maxDigits ? null : digits);
    if (digits) onType?.(digits);
  };

  const handleInputKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      onEnter?.();
      return;
    }
    handleKeyDown(event);
  };

  const isPeriod = variant === 'period';

  return (
    <Column ref={column} $period={isPeriod}>
      <ColumnLabel aria-hidden={!showLabel}>{showLabel ? label : ''}</ColumnLabel>
      {prev === null ? (
        <Placeholder aria-hidden="true" />
      ) : (
        <NeighborButton
          type="button"
          $period={isPeriod}
          aria-label={`${label} 이전 값 ${prev}`}
          onClick={() => step(-1)}
        >
          <Roll key={prev} $direction={direction}>{prev}</Roll>
        </NeighborButton>
      )}
      {onType ? (
        <Current $period={false}>
          <Roll key={current} data-roll $direction={direction} aria-hidden="true">{current}</Roll>
          <CurrentInput
            type="text"
            inputMode="numeric"
            autoComplete="off"
            role="spinbutton"
            aria-label={label}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={valueNow}
            aria-valuetext={valueText}
            value={typed ?? current}
            onChange={handleInput}
            onFocus={(event) => event.target.select()}
            onBlur={() => setTyped(null)}
            onKeyDown={handleInputKeyDown}
          />
        </Current>
      ) : (
        <Current
          $period={isPeriod}
          role="spinbutton"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={valueNow}
          aria-valuetext={valueText}
          onKeyDown={handleKeyDown}
        >
          <Roll key={current} $direction={direction}>{current}</Roll>
        </Current>
      )}
      {next === null ? (
        <Placeholder aria-hidden="true" />
      ) : (
        <NeighborButton
          type="button"
          $period={isPeriod}
          aria-label={`${label} 다음 값 ${next}`}
          onClick={() => step(1)}
        >
          <Roll key={next} $direction={direction}>{next}</Roll>
        </NeighborButton>
      )}
    </Column>
  );
};

const roll = (direction: 1 | -1) => keyframes`
  from {
    opacity: 0.6;
    transform: translateY(${direction * ROW_HEIGHT}px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

export const Trigger = styled.button<{ $invalid: boolean }>`
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  height: ${({ theme }) => adminTokens(theme).components.fieldHeight};
  padding: 0 16px;
  box-sizing: border-box;
  border: 1px solid ${({ theme }) => adminTokens(theme).colors.fieldBorder};
  border-radius: ${({ theme }) => adminTokens(theme).components.fieldRadius};
  background-color: ${({ theme }) => adminTokens(theme).colors.white};
  color: ${({ theme }) => adminTokens(theme).colors.text};
  font: inherit;
  font-size: ${({ theme }) => adminTokens(theme).typography.input};
  cursor: pointer;

  &:disabled {
    cursor: default;
  }

  ${({ theme }) => fieldFocusStyle(theme)}
  ${({ $invalid, theme }) => $invalid && invalidFieldStyle(theme)}
`;

export const Value = styled.span`
  flex: 1;
  text-align: left;
`;

export const Panel = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  width: 100%;
  margin-top: 16px;
  padding: 32px 24px;
  box-sizing: border-box;
  border: 1px solid ${({ theme }) => adminTokens(theme).colors.fieldBorder};
  border-radius: 16px;
  background-color: ${({ theme }) => adminTokens(theme).colors.white};
  animation: ${dropdownSlideDown} 0.2s ease-out;

  &:focus {
    outline: none;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

export const PanelTitle = styled.p`
  margin: 0;
  color: ${({ theme }) => adminTokens(theme).colors.black};
  font-size: 20px;
  font-weight: 700;
`;

export const Columns = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 32px;
`;

const Column = styled.div<{ $period: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: ${({ $period }) => ($period ? 48 : 76)}px;
`;

const Placeholder = styled.div`
  height: ${ROW_HEIGHT}px;
`;

const ColumnLabel = styled.span`
  height: 32px;
  margin-bottom: 8px;
  color: ${({ theme }) => adminTokens(theme).colors.black};
  font-size: 20px;
  line-height: 32px;
`;

const Roll = styled.span<{ $direction: 1 | -1 }>`
  display: inline-block;
  animation: ${({ $direction }) => roll($direction)} 0.3s cubic-bezier(0.25, 0.6, 0.35, 1);

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const NeighborButton = styled.button<{ $period: boolean }>`
  height: ${ROW_HEIGHT}px;
  border: none;
  background: none;
  padding: 0 8px;
  color: ${({ theme }) => adminTokens(theme).colors.secondaryText};
  font: inherit;
  font-size: ${({ $period }) => ($period ? 20 : 18)}px;
  font-weight: ${({ $period }) => ($period ? 400 : 700)};
  cursor: pointer;
  &:focus-visible {
    outline: 2px solid ${({ theme }) => adminTokens(theme).colors.primaryDark};
    outline-offset: 2px;
  }
`;

const Current = styled.div<{ $period: boolean }>`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: ${({ $period }) => ($period ? 48 : 76)}px;
  height: ${CURRENT_HEIGHT}px;
  box-sizing: border-box;
  border-top: 1px solid ${({ theme, $period }) => $period ? 'transparent' : adminTokens(theme).colors.text};
  border-bottom: 1px solid ${({ theme, $period }) => $period ? 'transparent' : adminTokens(theme).colors.text};
  color: ${({ theme, $period }) => $period ? adminTokens(theme).colors.black : adminTokens(theme).colors.text};
  font-size: ${({ $period }) => ($period ? 20 : 24)}px;
  &:focus-visible {
    outline: 2px solid ${({ theme }) => adminTokens(theme).colors.primaryDark};
    outline-offset: 2px;
  }

  &:focus-within [data-roll] {
    visibility: hidden;
  }
`;

const CurrentInput = styled.input`
  position: absolute;
  inset: 0;
  width: 100%;
  padding: 0;
  border: none;
  outline: none;
  background: transparent;
  color: ${({ theme }) => adminTokens(theme).colors.text};
  font: inherit;
  font-size: 24px;
  text-align: center;
  opacity: 0;

  &:focus {
    opacity: 1;
  }
`;

export const ConfirmButton = styled.button`
  width: 176px;
  height: 48px;
  border: 1px solid ${({ theme }) => adminTokens(theme).colors.primary};
  border-radius: 20px;
  background-color: ${({ theme }) => adminTokens(theme).colors.white};
  color: ${({ theme }) => adminTokens(theme).colors.primary};
  font: inherit;
  font-size: 20px;
  cursor: pointer;
  transition: all 0.2s ease-in-out;

  &:hover {
    background-color: ${({ theme }) => adminTokens(theme).colors.primaryLight};
    transform: translateY(-2px);
  }

  &:active {
    transform: scale(0.98);
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => adminTokens(theme).colors.primaryDark};
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &:hover,
    &:active {
      transform: none;
    }
  }
`;
