import { toHourMinute } from '@shared/lib/formatTime';
import type { UsageHistoryItem, UsageHistoryRecord } from '../model/types';

export const toUsageHistoryRecords = (
  items: readonly UsageHistoryItem[],
  getPurposeName: (purposeId: number) => string,
): UsageHistoryRecord[] =>
  items.map(({ id, purpose, name, count, seat, startTime, endTime, visitDate }) => ({
    id,
    name,
    detail: seat !== null ? `${String(seat).padStart(2, '0')}번` : `${count ?? 0}명`,
    purposeName: getPurposeName(purpose),
    startTime: toHourMinute(startTime),
    endTime: toHourMinute(endTime),
    visitDate,
  }));
