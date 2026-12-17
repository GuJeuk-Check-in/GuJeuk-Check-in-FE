import { useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { LoginForm as SharedLoginForm } from '@center/ui/auth';

import { takeReturnPath } from '@shared/lib/reloginDraft';
import { resetExpiredSession } from '@shared/lib/sessionExpired';
import type { MutationCallbacks } from '@center/ui/auth';
import type { OrganLoginRequest } from '@entities/auth';

import { useLogin } from '../model/useLogin';

const DEFAULT_PATH = '/log';
const CHANGE_PASSWORD_PATH = '/organ/change';

export const LoginForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const { login, isPending } = useLogin();

  const handleLogin = (values: OrganLoginRequest, callbacks: MutationCallbacks) => {
    void login(values, callbacks);
  };

  const handleLoginSuccess = () => {
    const savedPath = takeReturnPath();
    const returnPath = location.state?.returnPath ?? savedPath ?? DEFAULT_PATH;

    queryClient.removeQueries();
    resetExpiredSession();
    navigate(returnPath, { replace: true });
  };

  const handleChangePassword = () => {
    navigate(CHANGE_PASSWORD_PATH);
  };

  return (
    <SharedLoginForm
      isPending={isPending}
      onLogin={handleLogin}
      onSuccess={handleLoginSuccess}
      onChangePassword={handleChangePassword}
    />
  );
};
