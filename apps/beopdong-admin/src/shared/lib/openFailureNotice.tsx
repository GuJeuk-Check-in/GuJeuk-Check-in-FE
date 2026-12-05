import type { UseModalReturn } from '@center/ui/modal';
import { FailureIcon } from '@shared/ui/FailureIcon';

interface FailureNotice {
  readonly title: string;
  readonly subtitle: string;
  readonly confirmLabel?: string;
  readonly onConfirm?: () => void;
}

export const openFailureNotice = (
  modal: Pick<UseModalReturn, 'openModal' | 'closeModal'>,
  { title, subtitle, confirmLabel = '확인', onConfirm }: FailureNotice,
) => {
  modal.openModal({
    icon: <FailureIcon />,
    title,
    subtitle,
    theme: 'warning',
    buttons: [
      {
        label: confirmLabel,
        variant: 'primary',
        onClick: () => {
          modal.closeModal();
          onConfirm?.();
        },
      },
    ],
  });
};
