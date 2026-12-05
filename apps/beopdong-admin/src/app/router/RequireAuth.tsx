import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { tokenStorage } from '@entities/auth';

const LOGIN_PATH = '/organ/login';

export const RequireAuth = () => {
  const { pathname, search } = useLocation();

  if (!tokenStorage.getAccessToken()) {
    const returnPath = pathname + search;

    return <Navigate to={LOGIN_PATH} replace state={{ returnPath }} />;
  }

  return <Outlet />;
};
