const STAY_LIMIT_MS = 3 * 60 * 60 * 1000;

export const getCheckOutDeadline = (visitDate: string, visitTime: string) => {
  const enteredAt = Date.parse(`${visitDate}T${visitTime}:00+09:00`);
  return Number.isNaN(enteredAt) ? null : enteredAt + STAY_LIMIT_MS;
};
