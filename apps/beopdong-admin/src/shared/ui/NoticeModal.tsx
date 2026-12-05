import type { ComponentProps } from 'react';
import { Modal } from '@center/ui/modal';
import { FailureModal } from './FailureModal';

export const NoticeModal = (props: ComponentProps<typeof Modal>) =>
  props.config?.theme === 'warning' ? <FailureModal {...props} /> : <Modal {...props} />;
