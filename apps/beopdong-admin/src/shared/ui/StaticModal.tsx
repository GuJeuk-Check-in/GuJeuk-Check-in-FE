import type { ComponentProps } from 'react';
import { Modal } from '@center/ui/modal';

type StaticModalProps = ComponentProps<typeof Modal>;

export const StaticModal = (props: StaticModalProps) => <Modal {...props} closeOnBackdrop={false} />;
