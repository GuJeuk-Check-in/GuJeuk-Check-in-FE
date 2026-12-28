import styled from '@emotion/styled';
import { adminTokens } from '@center/tokens';
import { MAX_YEAR, MIN_YEAR, clamp, wrap } from './datePickerDate';
import { Columns, Spinner } from './WheelPickerParts';
import { YearSpinner } from './YearSpinner';

const MIN_MONTH = 1;
const MAX_MONTH = 12;

interface CalendarYearPickerProps {
  readonly activeDate: Date;
  readonly maxYear?: number;
  readonly maxMonth?: number;
  readonly onYearChange: (year: number) => void;
  readonly onMonthChange: (month: number) => void;
  readonly onClose: () => void;
}

export const CalendarYearPicker = ({ activeDate, maxYear = MAX_YEAR, maxMonth = MAX_MONTH, onYearChange, onMonthChange, onClose }: CalendarYearPickerProps) => {
  const year = activeDate.getFullYear();
  const month = activeDate.getMonth() + 1;

  const handleMonthStep = (delta: number) => onMonthChange(wrap(month + delta, maxMonth));

  const handleMonthType = (digits: string) => onMonthChange(clamp(Number(digits), MIN_MONTH, maxMonth));

  return (
    <Wrapper>
      <Title type="button" onClick={onClose} aria-label="연도 선택 닫기">
        {year}년 {month}월
      </Title>
      <Columns>
        <YearSpinner
          year={year}
          minYear={MIN_YEAR}
          maxYear={maxYear}
          showLabel={false}
          onYearChange={onYearChange}
          onEnter={onClose}
        />
        <Spinner
          label="월"
          showLabel={false}
          prev={maxMonth > MIN_MONTH ? String(wrap(month - 1, maxMonth)) : null}
          current={String(month)}
          next={maxMonth > MIN_MONTH ? String(wrap(month + 1, maxMonth)) : null}
          valueNow={month}
          min={MIN_MONTH}
          max={maxMonth}
          valueText={`${month}월`}
          accentOnInteract
          onStep={handleMonthStep}
          onType={handleMonthType}
          onEnter={onClose}
        />
      </Columns>
    </Wrapper>
  );
};

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rem;
  padding-bottom: 1rem;
`;

const Title = styled.button`
  border: none;
  background: none;
  padding: 0;
  color: ${({ theme }) => adminTokens(theme).colors.black};
  font: inherit;
  font-size: 1.375rem;
  font-weight: 500;
  cursor: pointer;
`;
