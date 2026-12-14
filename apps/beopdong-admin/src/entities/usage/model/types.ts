export interface UsageRecord {
  id: number;
  name: string;
  detail: string;
  purposeName: string;
  startTime: string;
  endTime: string;
  purposeRemainTime: number;
}

export interface UsageHistoryRecord {
  id: number;
  name: string;
  detail: string;
  purposeName: string;
  startTime: string;
  endTime: string;
  visitDate: string;
}

interface UsageStatusBase {
  id: number;
  name: string;
  startTime: string;
  endTime: string;
  purposeRemainTime: number;
}

export interface PcUsage extends UsageStatusBase {
  seat: number;
}

export interface GroupUsage extends UsageStatusBase {
  count: number;
}

export interface UsageStatus {
  pc: PcUsage[];
  pingPong: GroupUsage | null;
  sing: GroupUsage | null;
}

export interface UsageStatusResponse {
  usageStatus: UsageStatus;
}

export type UsagePurposeRef = string | number;

export interface UsageHistoryItem {
  id: number;
  purpose: UsagePurposeRef;
  name: string;
  count: number | null;
  visitDate: string;
  startTime: string;
  endTime: string;
  seat: number | null;
}

export interface UsageHistoryListResponse {
  content: UsageHistoryItem[];
  pageable: { pageNumber: number; pageSize: number };
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface UsageHistoryListRequest {
  page: number;
  purpose?: number;
}

export interface UsageGroup {
  id: 'pc' | 'pingPong' | 'sing';
  label: string;
  records: UsageRecord[];
}

export interface UsageHistoryDetailResponse {
  purpose: UsagePurposeRef;
  name: string;
  visitDate: string;
  usePurpose: string | null;
  startTime: string;
  endTime: string;
  seat: number | null;
  count: number | null;
}

export interface UpdateUsageHistoryRequest extends Omit<UsageHistoryDetailResponse, 'purpose'> {
  purpose: number;
}

interface UsageHistoryDetailBase {
  purpose: UsagePurposeRef;
  name: string;
  visitDate: string;
  startTime: string;
  endTime: string;
}

export interface PcUsageHistoryDetail extends UsageHistoryDetailBase {
  kind: 'pc';
  seat: number;
  usePurpose: string;
}

export interface GroupUsageHistoryDetail extends UsageHistoryDetailBase {
  kind: 'group';
  count: number;
}

export type UsageHistoryDetail = PcUsageHistoryDetail | GroupUsageHistoryDetail;

export type UsageHistoryDetailPatch = Partial<
  UsageHistoryDetailBase & Pick<PcUsageHistoryDetail, 'seat' | 'usePurpose'> & Pick<GroupUsageHistoryDetail, 'count'>
>;
