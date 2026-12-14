import { isAxiosError } from 'axios';

export const isServerError = (error: unknown) => isAxiosError(error) && (error.response?.status ?? 0) >= 500;
