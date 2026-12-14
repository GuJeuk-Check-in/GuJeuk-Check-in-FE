import type { ComponentProps } from 'react';
import { Modal } from '@center/ui/modal';

import { FailureModal } from './FailureModal';
import { StaticModal } from './StaticModal';

type NoticeModalProps = ComponentProps<typeof Modal>;

export const NoticeModal = (props: NoticeModalProps) =>
  props.config?.theme === 'warning' ? <FailureModal {...props} /> : <StaticModal {...props} />;
