import { clamp } from './datePickerDate';
import { Spinner } from './WheelPickerParts';

interface YearSpinnerProps {
  readonly year: number;
  readonly minYear: number;
  readonly maxYear: number;
  readonly showLabel?: boolean;
  readonly onYearChange: (year: number) => void;
  readonly onEnter?: () => void;
}

export const YearSpinner = ({ year, minYear, maxYear, showLabel, onYearChange, onEnter }: YearSpinnerProps) => {
  const changeYear = (next: number) => onYearChange(clamp(next, minYear, maxYear));

  return (
    <Spinner
      label="연도"
      showLabel={showLabel}
      prev={year > minYear ? String(year - 1) : null}
      current={String(year)}
      next={year < maxYear ? String(year + 1) : null}
      valueNow={year}
      min={minYear}
      max={maxYear}
      valueText={`${year}년`}
      maxDigits={4}
      accentOnInteract
      onStep={(delta) => changeYear(year + delta)}
      onType={(digits) => digits.length >= 4 && changeYear(Number(digits))}
      onEnter={onEnter}
    />
  );
};
