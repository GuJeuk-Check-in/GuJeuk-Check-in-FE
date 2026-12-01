import { isAxiosError } from 'axios';
import { axiosInstance } from './axiosInstance';

const EXCEL_TIMEOUT_MS = 20000;
const EXCEL_ERROR_MESSAGE = '엑셀 파일을 내려받지 못했습니다. 연결을 확인한 뒤 다시 시도해주세요.';

const parseFileName = (disposition: string | undefined, fallback: string) => {
  const encoded = disposition?.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
  if (!encoded) return fallback;
  try {
    return decodeURIComponent(encoded);
  } catch {
    return fallback;
  }
};

const readServerMessage = async (data: unknown) => {
  if (!(data instanceof Blob)) return null;
  try {
    const body = JSON.parse(await data.text()) as { message?: string };
    return body.message ?? null;
  } catch {
    return null;
  }
};

export const fetchExcelFile = async (url: string, fallbackFileName: string) => {
  try {
    const response = await axiosInstance.get<Blob>(url, { responseType: 'blob', timeout: EXCEL_TIMEOUT_MS });
    return {
      blob: response.data,
      fileName: parseFileName(response.headers['content-disposition'], fallbackFileName),
    };
  } catch (error) {
    const message = isAxiosError(error) ? await readServerMessage(error.response?.data) : null;
    throw new Error(message ?? EXCEL_ERROR_MESSAGE);
  }
};
