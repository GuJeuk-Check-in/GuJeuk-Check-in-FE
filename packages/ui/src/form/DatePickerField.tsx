import { useEffect, useId, useRef, useState } from 'react';
import { FaCalendarDays } from 'react-icons/fa6';
import { IoIosArrowDown, IoIosArrowUp } from 'react-icons/io';
import { DropdownContainer } from './DropdownParts';
import { useDelayedCommit } from './useDelayedCommit';
import { formatCalendarDate, formatDateToISOString } from './dateFormatters';
import {
  getMaxDay,
  getMaxMonth,
  MAX_YEAR,
  MIN_YEAR,
  parseDateParts,
  toDate,
  toDateParts,
  toValidDate,
  wrap,
  type DateParts,
} from './datePickerDate';
import { YearSpinner } from './YearSpinner';
import { Columns, Panel, PanelTitle, Spinner, Trigger, Value } from './WheelPickerParts';

interface DatePickerFieldProps {
  readonly label: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly panelTitle?: string;
  readonly precision?: 'day' | 'month' | 'year';
  readonly maxDate?: Date;
  readonly minYear?: number;
}

export const DatePickerField = ({ label, value, onChange, panelTitle = '날짜', precision = 'day', maxDate, minYear = MIN_YEAR }: DatePickerFieldProps) => {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const isPointerActive = useRef(false);
  const [open, setOpen] = useState(false);
  const limit = maxDate ? toDateParts(maxDate) : { year: MAX_YEAR, month: 12, day: 31 };
  const [picked, setPicked] = useState(() => parseDateParts(value, limit, minYear));
  const draft = toValidDate(picked, limit, minYear);

  const maxMonth = getMaxMonth(draft.year, limit);
  const maxDay = getMaxDay(draft.year, draft.month, limit);
  const hasDay = precision === 'day';
  const selected = parseDateParts(value, limit, minYear);
  const hasMonth = precision !== 'year';
  const displayValue = {
    day: formatCalendarDate(toDate(selected)),
    month: `${selected.year}년 ${selected.month}월`,
    year: `${selected.year}년`,
  }[precision];

  const { markChanged, commitNow } = useDelayedCommit(open, picked, () => onChange(formatDateToISOString(toDate(draft))));

  useEffect(() => {
    if (!open) return undefined;
    const startPointer = () => {
      isPointerActive.current = true;
    };
    const endPointer = () => {
      isPointerActive.current = false;
    };
    const closeOnOutsideClick = (event: MouseEvent) => {
      endPointer();
      if (!container.current || event.composedPath().includes(container.current)) return;

      commitNow();
      setOpen(false);
    };
    document.addEventListener('pointerdown', startPointer, true);
    document.addEventListener('pointercancel', endPointer, true);
    document.addEventListener('keydown', endPointer, true);
    document.addEventListener('click', closeOnOutsideClick, true);
    return () => {
      endPointer();
      document.removeEventListener('pointerdown', startPointer, true);
      document.removeEventListener('pointercancel', endPointer, true);
      document.removeEventListener('keydown', endPointer, true);
      document.removeEventListener('click', closeOnOutsideClick, true);
    };
  }, [open, commitNow]);

  const toggle = () => {
    if (open) commitNow();
    else setPicked(parseDateParts(value, limit, minYear));

    setOpen(!open);
  };

  const close = () => {
    commitNow();
    setOpen(false);
    trigger.current?.focus();
  };

  const updateDraft = (getNext: (date: DateParts) => Partial<DateParts>) => {
    markChanged();
    setPicked((date) => {
      const shown = toValidDate(date, limit, minYear);
      return { ...shown, ...getNext(shown) };
    });
  };

  const changeYear = (year: number) => updateDraft(() => ({ year }));

  const stepMonth = (delta: number) =>
    updateDraft((date) => ({ month: wrap(date.month + delta, getMaxMonth(date.year, limit)) }));

  const stepDay = (delta: number) =>
    updateDraft((date) => ({ day: wrap(date.day + delta, getMaxDay(date.year, date.month, limit)) }));

  const typeMonth = (digits: string) => updateDraft(() => ({ month: Number(digits) }));

  const typeDay = (digits: string) => updateDraft(() => ({ day: Number(digits) }));

  return (
    <DropdownContainer
      ref={container}
      onBlur={(event) => {
        if (!open || isPointerActive.current || event.currentTarget.contains(event.relatedTarget)) return;

        commitNow();
        setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.stopPropagation();
          close();
        }
      }}
    >
      <Trigger
        type="button"
        id={id}
        ref={trigger}
        $invalid={false}
        aria-label={`${label} ${displayValue}`}
        aria-expanded={open}
        aria-controls={open ? `${id}-panel` : undefined}
        onClick={toggle}
      >
        <FaCalendarDays size={24} aria-hidden="true" />
        <Value>{displayValue}</Value>
        {open ? <IoIosArrowUp size={20} aria-hidden="true" /> : <IoIosArrowDown size={20} aria-hidden="true" />}
      </Trigger>
      {open && (
        <Panel id={`${id}-panel`} tabIndex={-1} role="group" aria-label={panelTitle}>
          <PanelTitle>{panelTitle}</PanelTitle>
          <Columns>
            <YearSpinner
              year={draft.year}
              minYear={minYear}
              maxYear={limit.year}
              onYearChange={changeYear}
              onEnter={close}
            />
            {hasMonth && (
              <Spinner
                label="월"
                prev={maxMonth > 1 ? String(wrap(draft.month - 1, maxMonth)) : null}
                current={String(draft.month)}
                next={maxMonth > 1 ? String(wrap(draft.month + 1, maxMonth)) : null}
                valueNow={draft.month}
                min={1}
                max={maxMonth}
                valueText={`${draft.month}월`}
                onStep={stepMonth}
                onType={typeMonth}
                onEnter={close}
              />
            )}
            {hasDay && (
              <Spinner
                label="일"
                prev={maxDay > 1 ? String(wrap(draft.day - 1, maxDay)) : null}
                current={String(draft.day)}
                next={maxDay > 1 ? String(wrap(draft.day + 1, maxDay)) : null}
                valueNow={draft.day}
                min={1}
                max={maxDay}
                valueText={`${draft.day}일`}
                onStep={stepDay}
                onType={typeDay}
                onEnter={close}
              />
            )}
          </Columns>
        </Panel>
      )}
    </DropdownContainer>
  );
};
