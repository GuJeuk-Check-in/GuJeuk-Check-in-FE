import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { tokenStorage } from '@entities/auth';
import { useExpiredSession } from '@shared/lib/sessionExpired';

const LOGIN_PATH = '/organ/login';

export const RequireAuth = () => {
  const { pathname, search } = useLocation();

  const expiredSession = useExpiredSession();

  if (!expiredSession && !tokenStorage.getAccessToken()) {
    const returnPath = pathname + search;

    return <Navigate to={LOGIN_PATH} replace state={{ returnPath }} />;
  }

  return <Outlet />;
};
