import { isAxiosError } from 'axios';
import type { UseModalReturn } from '@center/ui/modal';
import { openFailureNotice } from '@shared/lib/openFailureNotice';

export const isDuplicateNameError = (error: unknown) => isAxiosError(error) && error.response?.status === 409;

export const openDuplicateNameNotice = (
  modal: Pick<UseModalReturn, 'openModal' | 'closeModal'>,
  action: '추가' | '수정',
) =>
  openFailureNotice(modal, {
    title: '이미 같은 이름의 이용대장이 있습니다',
    subtitle: `다른 이름으로 ${action}해 주세요`,
    confirmLabel: '목록으로',
  });
