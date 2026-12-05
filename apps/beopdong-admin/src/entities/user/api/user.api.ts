import { isAxiosError } from 'axios';
import { axiosInstance, fetchExcelFile } from '@shared/api';
import type { UpdateUserRequest, UserDetail, UserListResponse, UserSearchResponse } from '../model/types';

type UserDetailResponse = Omit<UserDetail, 'route'> & { route: UserDetail['route'] | '기타' };

export const getUserList = async (page: number, signal: AbortSignal) => {
  const response = await axiosInstance.get<UserListResponse>('/user', {
    params: { page },
    signal,
  });
  return response.data;
};

const EMPTY_SEARCH_STATUSES = [400, 404];

export const searchUsers = async (name: string, signal: AbortSignal): Promise<UserSearchResponse> => {
  try {
    const { data } = await axiosInstance.get<UserSearchResponse>('/user/search', {
      params: { name },
      signal,
    });
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response && EMPTY_SEARCH_STATUSES.includes(error.response.status)) {
      return { totalCount: 0, content: [] };
    }
    throw error;
  }
};

export const getUserDetail = async (userId: string, signal: AbortSignal): Promise<UserDetail> => {
  const { data } = await axiosInstance.get<UserDetailResponse>(`/user/${userId}`, { signal });

  return { ...data, route: data.route === '기타' ? 'OTHER' : data.route };
};

export const updateUser = async (userId: string, request: UpdateUserRequest): Promise<void> => {
  await axiosInstance.patch(`/user/${userId}`, request);
};

export const getUserExcel = (yearMonth: string) =>
  fetchExcelFile(`/organ/excel/user/${yearMonth}`, `${yearMonth} 회원 목록.xlsx`);
