import { isAxiosError } from 'axios';
import type { UseModalReturn } from '@center/ui/modal';
import { getApiErrorMessage } from './getApiErrorMessage';
import { openFailureNotice } from './openFailureNotice';

const FALLBACK_MESSAGE = '해당 이용대장은 수정하거나 삭제할 수 없습니다';

const formatRequestTime = (date: Date) => {
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `(${hours < 12 ? '오전' : '오후'}) ${hours % 12 || 12}:${minutes}`;
};

export const isBadRequestError = (error: unknown) => isAxiosError(error) && error.response?.status === 400;

export const openBadRequestNotice = (modal: Pick<UseModalReturn, 'openModal' | 'closeModal'>, error: unknown) =>
  openFailureNotice(modal, {
    title: '잘못된 요청입니다',
    subtitle: getApiErrorMessage(error, `${formatRequestTime(new Date())}, ${FALLBACK_MESSAGE}`),
    confirmLabel: '확인',
  });
