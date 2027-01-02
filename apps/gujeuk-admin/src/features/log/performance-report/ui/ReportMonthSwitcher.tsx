import type { VisitStatisticsRequest } from '@entities/log';
import {
  MonthOptionButton,
  MonthSwitcher,
} from './ReportMonthSwitcher.styles';

const MONTH_POSITIONS = ['previous', 'active', 'next'] as const;

type ReportMonthSwitcherProps = {
  readonly selectedPeriod: Readonly<VisitStatisticsRequest>;
  readonly isLoading: boolean;
  readonly onMonthChange: (period: VisitStatisticsRequest) => void;
};

export const ReportMonthSwitcher = ({
  selectedPeriod,
  isLoading,
  onMonthChange,
}: ReportMonthSwitcherProps) => {
  return (
    <MonthSwitcher aria-label="월별 실적 월 선택" role="group">
      {MONTH_POSITIONS.map((monthPosition, index) => {
        const date = new Date(
          selectedPeriod.year,
          selectedPeriod.month - 2 + index,
          1
        );
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const isSelected = monthPosition === 'active';
        const isDisabled = isLoading || isSelected;

        return (
          <MonthOptionButton
            key={`${year}-${month}`}
            aria-disabled={isDisabled}
            aria-label={`${year}년 ${month}월 월별 실적 조회`}
            aria-pressed={isSelected}
            data-position={monthPosition}
            title={`${year}년 ${month}월`}
            onClick={() => {
              if (isDisabled) {
                return;
              }

              onMonthChange({ year, month });
            }}
            type="button"
          >
            {month}월
          </MonthOptionButton>
        );
      })}
    </MonthSwitcher>
  );
};
