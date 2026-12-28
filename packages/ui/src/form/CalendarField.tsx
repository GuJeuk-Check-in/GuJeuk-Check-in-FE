import { useId, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { FaCalendarDays } from 'react-icons/fa6';
import { IoIosArrowBack, IoIosArrowDown, IoIosArrowForward, IoIosArrowUp } from 'react-icons/io';
import { DropdownContainer, DropdownLabel, DropdownArrowIcon } from './DropdownParts';
import { CalendarTrigger, CalendarValue, CalendarWrapper, StyledCalendar } from './CalendarParts';
import { CalendarYearPicker } from './CalendarYearPicker';
import { formatCalendarDate } from './dateFormatters';
import 'react-calendar/dist/Calendar.css';

interface CalendarFieldProps {
  readonly value: Date | null;
  readonly onChange: (value: Date) => void;
  readonly label?: string;
  readonly legacy?: boolean;
  readonly invalid?: boolean;
  readonly icon?: ReactNode;
  readonly variant?: 'default' | 'wide';
  readonly span?: 'full' | 'double';
  readonly formatValue?: (date: Date) => string;
  readonly maxDate?: Date;
}

const startOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1);

export const CalendarField = ({ value, onChange, label = '방문 날짜', legacy = false, invalid = false, icon, variant = 'default', span = 'full', formatValue = formatCalendarDate, maxDate }: CalendarFieldProps) => {
  const wide = variant === 'wide';
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [yearPicking, setYearPicking] = useState(false);
  const [activeDate, setActiveDate] = useState(() => startOfMonth(value ?? new Date()));

  const handleDateSelect = (date: Date | null | [Date | null, Date | null]) => {
    if (!(date instanceof Date)) return;
    onChange(date);
    setOpen(false);
    setYearPicking(false);
    trigger.current?.focus();
  };

  const handleTriggerClick = () => {
    if (!open) setActiveDate(startOfMonth(value ?? new Date()));

    setYearPicking(false);
    setOpen((previous) => !previous);
  };

  const handleWrapperClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!yearPicking) return;
    if ((event.target as HTMLElement).closest('button, input')) return;

    setYearPicking(false);
  };

  const handleYearChange = (year: number) => setActiveDate(new Date(year, activeDate.getMonth(), 1));

  const handleActiveStartDateChange = ({ action, activeStartDate }: { action: string; activeStartDate: Date | null }) => {
    if (action === 'drillUp') return;
    if (activeStartDate) setActiveDate(activeStartDate);
  };

  const wideCalendarProps = wide
    ? { view: 'month' as const, activeStartDate: activeDate, onActiveStartDateChange: handleActiveStartDateChange, onDrillUp: () => setYearPicking(true) }
    : {};

  return (
    <DropdownContainer
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <DropdownLabel id={`${id}-label`} htmlFor={id}>{label}</DropdownLabel>
      <CalendarTrigger
        $legacy={legacy} $invalid={invalid} aria-invalid={invalid || undefined} type="button" id={id} ref={trigger}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-expanded={open} aria-controls={open ? `${id}-calendar` : undefined}
        onClick={handleTriggerClick}
      >
        {icon ?? <FaCalendarDays size={24} aria-hidden="true" />}
        <CalendarValue id={`${id}-value`} $placeholder={!value} $legacy={legacy}>
          {value ? formatValue(value) : `${label}를 선택해주세요${legacy ? '.' : ''}`}
        </CalendarValue>
        {!wide && (
          <DropdownArrowIcon aria-hidden="true">
            {open ? <IoIosArrowUp size={20} /> : <IoIosArrowDown size={20} />}
          </DropdownArrowIcon>
        )}
      </CalendarTrigger>
      {open && (
        <CalendarWrapper $legacy={legacy} $wide={wide} $span={span} id={`${id}-calendar`} role="group" aria-labelledby={`${id}-label`} onClick={handleWrapperClick}>
          {wide && yearPicking ? (
            <CalendarYearPicker
              activeDate={activeDate}
              maxYear={maxDate?.getFullYear()}
              onYearChange={handleYearChange}
              onClose={() => setYearPicking(false)}
            />
          ) : (
            <StyledCalendar
              {...wideCalendarProps}
              $legacy={legacy} $wide={wide} value={value} onChange={handleDateSelect} maxDate={maxDate}
              calendarType="gregory" locale="ko-KR"
              nextLabel={wide ? <IoIosArrowForward aria-hidden="true" /> : '›'}
              prevLabel={wide ? <IoIosArrowBack aria-hidden="true" /> : '‹'}
              next2Label={wide ? null : undefined} prev2Label={wide ? null : undefined}
              formatDay={wide ? (_locale, date) => String(date.getDate()) : undefined}
              navigationAriaLabel="달력 탐색" prevAriaLabel="이전 기간" nextAriaLabel="다음 기간"
              prev2AriaLabel="이전 연도" next2AriaLabel="다음 연도"
            />
          )}
        </CalendarWrapper>
      )}
    </DropdownContainer>
  );
};
