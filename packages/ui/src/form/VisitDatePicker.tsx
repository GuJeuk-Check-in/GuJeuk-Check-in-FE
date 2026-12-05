import type { ReactNode } from 'react';
import { CalendarField } from './CalendarField';
import { formatDateToISOString, parseCalendarDate } from './dateFormatters';

interface VisitDatePickerProps {
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly label?: string;
  readonly icon?: ReactNode;
  readonly variant?: 'default' | 'wide';
  readonly span?: 'full' | 'double';
  readonly formatValue?: (date: Date) => string;
  readonly invalid?: boolean;
  readonly maxDate?: Date;
}

export const VisitDatePicker = ({ value, onChange, label, icon, variant, span, formatValue, invalid, maxDate }: VisitDatePickerProps) => (
  <CalendarField
    value={parseCalendarDate(value)}
    onChange={(date) => onChange(formatDateToISOString(date))}
    label={label}
    icon={icon}
    variant={variant}
    span={span}
    formatValue={formatValue}
    invalid={invalid}
    maxDate={maxDate}
  />
);
