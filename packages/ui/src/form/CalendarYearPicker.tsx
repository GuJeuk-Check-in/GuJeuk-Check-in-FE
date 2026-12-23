import styled from '@emotion/styled';
import { adminTokens } from '@center/tokens';
import { MAX_YEAR, MIN_YEAR } from './datePickerDate';
import { YearSpinner } from './YearSpinner';

interface CalendarYearPickerProps {
  readonly activeDate: Date;
  readonly maxYear?: number;
  readonly onYearChange: (year: number) => void;
  readonly onClose: () => void;
}

export const CalendarYearPicker = ({ activeDate, maxYear = MAX_YEAR, onYearChange, onClose }: CalendarYearPickerProps) => {
  const year = activeDate.getFullYear();

  return (
    <Wrapper>
      <Title type="button" onClick={onClose} aria-label="연도 선택 닫기">
        {year}년 {activeDate.getMonth() + 1}월
      </Title>
      <YearSpinner
        year={year}
        minYear={MIN_YEAR}
        maxYear={maxYear}
        showLabel={false}
        onYearChange={onYearChange}
        onEnter={onClose}
      />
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
