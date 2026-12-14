import type { UseModalReturn } from '@center/ui/modal';
import { openFailureNotice } from './openFailureNotice';

export const openInputCheckNotice = (
  modal: Pick<UseModalReturn, 'openModal' | 'closeModal'>,
  message: string,
) => openFailureNotice(modal, { title: '입력 확인', subtitle: message });
