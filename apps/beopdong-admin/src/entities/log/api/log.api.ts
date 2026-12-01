import { axiosInstance, fetchExcelFile } from '@shared/api';
import type { CreateVisitResponse, VisitDetailResponse, VisitListResponse, VisitRequest } from '../model/dto';

export const VISIT_PAGE_SIZE = 30;

export const getVisits = async (page: number, size: number = VISIT_PAGE_SIZE) => {
  const response = await axiosInstance.get<VisitListResponse>('/log/organ', { params: { page, size } });
  return response.data;
};

export const getVisit = async (logId: string | number) => {
  const response = await axiosInstance.get<VisitDetailResponse>(`/log/organ/${logId}`);
  return response.data;
};

export const deleteVisit = async (logId: number) => {
  await axiosInstance.delete(`/log/${logId}`);
};

export const checkOutVisit = async (logId: number) => {
  await axiosInstance.patch(`/log/${logId}/check-out`);
};

export const updateVisit = async (logId: number, payload: VisitRequest) => {
  await axiosInstance.patch(`/log/${logId}`, payload);
};

export const createVisit = async (payload: VisitRequest) => {
  const response = await axiosInstance.post<CreateVisitResponse>('/log', payload);
  return response.data;
};

export type VisitExcelRequest =
  | { period: 'day'; date: string }
  | { period: 'month'; yearMonth: string }
  | { period: 'half'; year: string; half: 1 | 2 };

export const getVisitExcel = (request: VisitExcelRequest) => {
  switch (request.period) {
    case 'day':
      return fetchExcelFile(`/organ/excel/log/${request.date}`, `${request.date} 방명록.xlsx`);
    case 'month':
      return fetchExcelFile(`/organ/excel/log/month/${request.yearMonth}`, `${request.yearMonth} 방명록.xlsx`);
    case 'half':
      return fetchExcelFile(
        `/organ/excel/log/half/${request.year}?half=${request.half}`,
        `${request.year}년 ${request.half === 1 ? '상반기' : '하반기'} 방명록.xlsx`,
      );
  }
};
