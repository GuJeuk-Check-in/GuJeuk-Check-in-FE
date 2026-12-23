import { parseCalendarDate } from './dateFormatters';

export interface DateParts {
  readonly year: number;
  readonly month: number;
  readonly day: number;
}

export const MIN_YEAR = 1900;
export const MAX_YEAR = 2100;

export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export const wrap = (value: number, max: number) => ((value - 1 + max) % max) + 1;

const getDaysInMonth = (year: number, month: number) => new Date(year, month, 0).getDate();

export const toDateParts = (date: Date): DateParts => ({
  year: date.getFullYear(),
  month: date.getMonth() + 1,
  day: date.getDate(),
});

export const getMaxMonth = (year: number, limit: DateParts) => (year === limit.year ? limit.month : 12);

export const getMaxDay = (year: number, month: number, limit: DateParts) =>
  year === limit.year && month === limit.month ? limit.day : getDaysInMonth(year, month);

export const toValidDate = ({ year, month, day }: DateParts, limit: DateParts, minYear = MIN_YEAR): DateParts => {
  const validYear = clamp(year, minYear, limit.year);
  const validMonth = clamp(month, 1, getMaxMonth(validYear, limit));
  return { year: validYear, month: validMonth, day: clamp(day, 1, getMaxDay(validYear, validMonth, limit)) };
};

export const parseDateParts = (value: string, limit: DateParts, minYear = MIN_YEAR) =>
  toValidDate(toDateParts(parseCalendarDate(value) ?? new Date()), limit, minYear);

export const toDate = ({ year, month, day }: DateParts) => new Date(year, month - 1, day);
