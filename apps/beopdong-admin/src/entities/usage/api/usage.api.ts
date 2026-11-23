import { axiosInstance } from '@shared/api';
import type {
  UpdateUsageHistoryRequest,
  UsageHistoryDetailResponse,
  UsageHistoryListRequest,
  UsageHistoryListResponse,
  UsageStatusResponse,
} from '../model/types';

export const endUsageEarly = async (usageId: number) => {
  await axiosInstance.patch(`/organ/purpose/${usageId}/end`);
};

export const getUsageStatus = async () => {
  const response = await axiosInstance.get<UsageStatusResponse>('/organ/purpose');
  return response.data;
};

export const USAGE_HISTORY_PAGE_SIZE = 30;

export const getUsageHistory = async ({ page, purpose }: UsageHistoryListRequest) => {
  const response = await axiosInstance.get<UsageHistoryListResponse>('/organ/purpose/completed', {
    params: { page, size: USAGE_HISTORY_PAGE_SIZE, purpose },
  });
  return response.data;
};

export const updateUsageHistory = async (usageId: number, payload: UpdateUsageHistoryRequest) => {
  await axiosInstance.put(`/organ/purpose/${usageId}`, payload);
};

export const getUsageHistoryDetail = async (usageId: number) => {
  const response = await axiosInstance.get<UsageHistoryDetailResponse>(`/organ/purpose/${usageId}`);
  return response.data;
};

export const deleteUsageHistory = async (usageId: number) => {
  await axiosInstance.delete(`/organ/purpose/${usageId}`);
};
