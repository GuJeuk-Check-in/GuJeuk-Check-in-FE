import styled from '@emotion/styled';

import { orangePalette } from '@center/tokens';
import { tokenStorage } from '@entities/auth';
import { saveForRelogin } from '@shared/lib/reloginDraft';

import { ConfirmModal } from '@shared/ui/ConfirmModal';

const LOGIN_PATH = '/organ/login';

const moveToLogin = () => {
  const { pathname, search } = window.location;

  tokenStorage.clear();
  saveForRelogin(pathname + search);
  window.location.replace(LOGIN_PATH);
};

export const SessionExpiredModal = ({ isOpen }: { isOpen: boolean }) => (
  <ExpiredModal
    isOpen={isOpen}
    closeOnEscape={false}
    config={{
      title: '로그인 시간이 만료되었습니다',
      subtitle: '다시 로그인해주세요 (작성한 내용은 유지됩니다)',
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
