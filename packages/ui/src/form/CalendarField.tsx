import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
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

const INTERACTIVE_SELECTOR = 'button, input';
const YEAR_INPUT_SELECTOR = 'input';
const CALENDAR_HEADER_SELECTOR = '.react-calendar__navigation__label';

const startOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1);

const isInteractiveTarget = (event: MouseEvent<HTMLDivElement>) => Boolean((event.target as HTMLElement).closest(INTERACTIVE_SELECTOR));

export const CalendarField = ({ value, onChange, label = '방문 날짜', legacy = false, invalid = false, icon, variant = 'default', span = 'full', formatValue = formatCalendarDate, maxDate }: CalendarFieldProps) => {
  const id = useId();
  const getMaxMonthIndex = (year: number) => (maxDate && year === maxDate.getFullYear() ? maxDate.getMonth() : 11);
  const wide = variant === 'wide';

  const trigger = useRef<HTMLButtonElement>(null);
  const calendarWrapper = useRef<HTMLDivElement>(null);
  const wasYearPicking = useRef(false);

  const [open, setOpen] = useState(false);
  const [yearPicking, setYearPicking] = useState(false);
  const [activeDate, setActiveDate] = useState(() => startOfMonth(value ?? new Date()));

  useEffect(() => {
    if (wasYearPicking.current === yearPicking) return;

    wasYearPicking.current = yearPicking;

    const target = yearPicking ? YEAR_INPUT_SELECTOR : CALENDAR_HEADER_SELECTOR;

    calendarWrapper.current?.querySelector<HTMLElement>(target)?.focus();
  }, [yearPicking]);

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

  const handleWrapperMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    if (!yearPicking) return;
    if (isInteractiveTarget(event)) return;

    event.preventDefault();
  };

  const handleWrapperClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!yearPicking) return;
    if (isInteractiveTarget(event)) return;

    setYearPicking(false);
  };

  const handleYearChange = (year: number) => {
    const month = Math.min(activeDate.getMonth(), getMaxMonthIndex(year));

    setActiveDate(new Date(year, month, 1));
  };

  const handleMonthChange = (month: number) => setActiveDate(new Date(activeDate.getFullYear(), month - 1, 1));

  const handleActiveStartDateChange = ({ action, activeStartDate }: { action: string; activeStartDate: Date | null }) => {
    if (action === 'drillUp') return;
    if (!activeStartDate) return;

    setActiveDate(activeStartDate);
  };

  const maxMonth = maxDate && activeDate.getFullYear() === maxDate.getFullYear() ? maxDate.getMonth() + 1 : undefined;

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget)) return;

    setOpen(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape') return;

    setOpen(false);
    trigger.current?.focus();
  };

  const wideCalendarProps = wide
    ? { view: 'month' as const, activeStartDate: activeDate, onActiveStartDateChange: handleActiveStartDateChange, onDrillUp: () => setYearPicking(true) }
    : {};

  return (
    <DropdownContainer onBlur={handleBlur} onKeyDown={handleKeyDown}>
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
        <CalendarWrapper $legacy={legacy} $wide={wide} $span={span} id={`${id}-calendar`} ref={calendarWrapper} role="group" aria-labelledby={`${id}-label`} onMouseDown={handleWrapperMouseDown} onClick={handleWrapperClick}>
          {wide && yearPicking ? (
            <CalendarYearPicker
              activeDate={activeDate}
              maxYear={maxDate?.getFullYear()}
              maxMonth={maxMonth}
              onYearChange={handleYearChange}
              onMonthChange={handleMonthChange}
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
