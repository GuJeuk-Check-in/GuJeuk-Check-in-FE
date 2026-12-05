import type {
  UsageHistoryDetail,
  UsageHistoryDetailPatch,
  UpdateUsageHistoryRequest,
  UsageHistoryDetailResponse,
} from '../model/types';

export const toUsageHistoryDetail = ({
  seat,
  count,
  usePurpose,
  ...base
}: UsageHistoryDetailResponse): UsageHistoryDetail =>
  seat !== null
    ? { ...base, kind: 'pc', seat, usePurpose: usePurpose ?? '' }
    : { ...base, kind: 'group', count: count ?? 0 };

export const applyUsageHistoryPatch = (
  detail: UsageHistoryDetail,
  patch: UsageHistoryDetailPatch,
): UsageHistoryDetail => ({ ...detail, ...patch }) as UsageHistoryDetail;

export const toUpdateUsageHistoryRequest = (detail: UsageHistoryDetail): UpdateUsageHistoryRequest => {
  const { purpose, name, visitDate, startTime, endTime } = detail;
  const base = { purpose, name, visitDate, startTime, endTime };

  return detail.kind === 'pc'
    ? { ...base, usePurpose: detail.usePurpose, seat: detail.seat, count: null }
    : { ...base, usePurpose: null, seat: null, count: detail.count };
};
