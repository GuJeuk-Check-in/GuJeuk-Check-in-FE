import { useLoadFailureModal, type LoadFailureModalOptions } from '@shared/lib/useLoadFailureModal';
import { ConfirmModal } from './ConfirmModal';

export const LoadFailureModal = (options: LoadFailureModalOptions) => {
  const { isOpen, config, closeModal } = useLoadFailureModal(options);

  return <ConfirmModal isOpen={isOpen} config={config} onClose={closeModal} />;
};
