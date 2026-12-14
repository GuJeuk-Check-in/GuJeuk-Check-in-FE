import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { IoIosArrowDown, IoIosArrowUp } from 'react-icons/io';
import { MdOutlineAccessTime } from 'react-icons/md';
import { DropdownContainer, DropdownLabel } from './DropdownParts';
import { useDelayedCommit } from './useDelayedCommit';
import { Columns, Panel, PanelTitle, Spinner, Trigger, Value } from './WheelPickerParts';

interface TimePickerFieldProps {
  readonly label: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly open?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly panelTitle?: string;
  readonly disabled?: boolean;
  readonly invalid?: boolean;
}

type Period = '오전' | '오후';

const pad = (value: number) => String(value).padStart(2, '0');

const parseTime = (value: string) => {
  const [hour = '0', minute = '0'] = value.split(':');
  return { hour: Number(hour) % 24 || 0, minute: Number(minute) % 60 || 0 };
};

const toHour12 = (hour: number) => hour % 12 || 12;

export const TimePickerField = ({
  label,
  value,
  onChange,
  open: controlledOpen,
  onOpenChange,
  panelTitle = '방문시간',
  disabled = false,
  invalid = false,
}: TimePickerFieldProps) => {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const [innerOpen, setInnerOpen] = useState(false);
  const [draft, setDraft] = useState(() => parseTime(value));
  const open = !disabled && (controlledOpen ?? innerOpen);
  const [wasOpen, setWasOpen] = useState(open);

  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setDraft(parseTime(value));
  }

  const { markChanged, commitNow } = useDelayedCommit(open, draft, () => onChange(`${pad(draft.hour)}:${pad(draft.minute)}`));

  const isEmpty = !value;

  const commitOnClose = useCallback(() => {
    if (isEmpty) markChanged();

    commitNow();
  }, [isEmpty, markChanged, commitNow]);

  useEffect(() => {
    if (!open) return undefined;

    const commitOnOutsidePointer = (event: PointerEvent) => {
      if (container.current && !event.composedPath().includes(container.current)) commitOnClose();
    };

    document.addEventListener('pointerdown', commitOnOutsidePointer, true);

    return () => document.removeEventListener('pointerdown', commitOnOutsidePointer, true);
  }, [open, commitOnClose]);

  const setOpen = (next: boolean) => {
    if (!next) commitOnClose();

    setInnerOpen(next);
    onOpenChange?.(next);
  };

  const updateDraft = (getNext: (time: typeof draft) => typeof draft) => {
    markChanged();
    setDraft(getNext);
  };

  const period: Period = draft.hour >= 12 ? '오후' : '오전';
  const hour12 = toHour12(draft.hour);

  const changePeriod = (next: Period) =>
    updateDraft(({ hour, minute }) => ({ hour: (hour % 12) + (next === '오후' ? 12 : 0), minute }));

  const stepPeriod = (delta: number) => changePeriod(delta < 0 ? '오전' : '오후');

  const stepHour = (delta: number) =>
    updateDraft(({ hour, minute }) => {
      const next = ((toHour12(hour) - 1 + delta + 12) % 12) + 1;
      return { hour: (next % 12) + (hour >= 12 ? 12 : 0), minute };
    });

  const stepMinute = (delta: number) =>
    updateDraft(({ hour, minute }) => ({ hour, minute: (minute + delta + 60) % 60 }));

  const typeHour = (digits: string) => {
    const typed = Math.min(Number(digits), 12);
    updateDraft(({ hour, minute }) => ({ hour: (typed % 12) + (hour >= 12 ? 12 : 0), minute }));
  };

  const typeMinute = (digits: string) =>
    updateDraft(({ hour }) => ({ hour, minute: Math.min(Number(digits), 59) }));

  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  return (
    <DropdownContainer
      ref={container}
      onBlur={(event) => {
        if (open && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <DropdownLabel id={`${id}-label`} htmlFor={id}>{label}</DropdownLabel>
      <Trigger
        type="button"
        id={id}
        ref={trigger}
        aria-labelledby={`${id}-label ${id}-value`}
        disabled={disabled}
        $invalid={invalid}
        aria-invalid={invalid || undefined}
        aria-expanded={open}
        aria-controls={open ? `${id}-panel` : undefined}
        onClick={() => setOpen(!open)}
      >
        <MdOutlineAccessTime size={24} aria-hidden="true" />
        <Value id={`${id}-value`}>{pad(parseTime(value).hour)} : {pad(parseTime(value).minute)}</Value>
        {open ? <IoIosArrowUp size={20} aria-hidden="true" /> : <IoIosArrowDown size={20} aria-hidden="true" />}
      </Trigger>
      {open && (
        <Panel id={`${id}-panel`} tabIndex={-1} role="group" aria-label={panelTitle}>
          <PanelTitle>{panelTitle}</PanelTitle>
          <Columns>
            <Spinner
              label="오전 오후"
              showLabel={false}
              variant="period"
              prev={period === '오후' ? '오전' : null}
              current={period}
              next={period === '오전' ? '오후' : null}
              valueNow={period === '오후' ? 1 : 0}
              min={0}
              max={1}
              valueText={period}
              onStep={stepPeriod}
            />
            <Spinner
              label="시"
              prev={String(((hour12 + 10) % 12) + 1)}
              current={String(hour12)}
              next={String((hour12 % 12) + 1)}
              valueNow={hour12}
              min={1}
              max={12}
              valueText={`${hour12}시`}
              onStep={stepHour}
              onType={typeHour}
              onEnter={close}
            />
            <Spinner
              label="분"
              prev={pad((draft.minute + 59) % 60)}
              current={pad(draft.minute)}
              next={pad((draft.minute + 1) % 60)}
              valueNow={draft.minute}
              min={0}
              max={59}
              valueText={`${draft.minute}분`}
              onStep={stepMinute}
              onType={typeMinute}
              onEnter={close}
            />
          </Columns>
        </Panel>
      )}
    </DropdownContainer>
  );
};
