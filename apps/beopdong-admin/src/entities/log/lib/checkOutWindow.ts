import type { CheckOutWindow } from '../model/types';

const STAY_LIMIT_MS = 3 * 60 * 60 * 1000;

export const getCheckOutWindow = (visitDate: string, visitTime: string): CheckOutWindow | null => {
  const enteredAt = Date.parse(`${visitDate}T${visitTime}:00+09:00`);

  if (Number.isNaN(enteredAt)) return null;

  return { opensAt: enteredAt, closesAt: enteredAt + STAY_LIMIT_MS };
};

export const isCheckOutOpen = (checkOutWindow: CheckOutWindow | null | undefined, now: number) => {
  if (!checkOutWindow) return false;

  const hasEntered = checkOutWindow.opensAt <= now;
  const isBeforeClosing = now < checkOutWindow.closesAt;

  return hasEntered && isBeforeClosing;
};
