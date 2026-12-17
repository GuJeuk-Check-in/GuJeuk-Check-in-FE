import styled from '@emotion/styled';

import { orangePalette } from '@center/tokens';
import { ConfirmModal } from '@shared/ui/ConfirmModal';

const LOGIN_PATH = '/organ/login';

interface SessionExpiredModalProps {
  isOpen: boolean;
  isDraftKept: boolean;
}

const moveToLogin = () => window.location.replace(LOGIN_PATH);

export const SessionExpiredModal = ({ isOpen, isDraftKept }: SessionExpiredModalProps) => (
  <ExpiredModal
    isOpen={isOpen}
    closeOnEscape={false}
    config={{
      title: '로그인 시간이 만료되었습니다',
      subtitle: isDraftKept ? '다시 로그인해주세요 (작성한 내용은 유지됩니다)' : '다시 로그인해주세요',
      theme: 'warning',
      buttons: [{ label: '로그인하기', variant: 'primary', bgColor: orangePalette.main, onClick: moveToLogin }],
    }}
  />
);

const ExpiredModal = styled(ConfirmModal)`
  h2 {
    color: ${orangePalette.main};
  }
`;
