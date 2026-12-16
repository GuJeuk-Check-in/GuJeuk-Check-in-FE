import { StrictMode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import { tokenStorage } from '@entities/auth';
import { setAccessTokenProvider, setUnauthorizedHandler } from '@shared/api';
import { saveForRelogin } from '@shared/lib/reloginDraft';
import { expireSession, getExpiredSession } from '@shared/lib/sessionExpired';

import App from './App';
import './styles/global.css';

const LOGIN_PATH = '/organ/login';

const handleUnauthorized = () => {
  const { pathname, search } = window.location;

  if (pathname !== LOGIN_PATH && !getExpiredSession()) {
    expireSession({ isDraftKept: saveForRelogin(pathname + search) });
  }

  tokenStorage.clear();
};

setAccessTokenProvider(tokenStorage.getAccessToken);
setUnauthorizedHandler(handleUnauthorized);

const root = document.getElementById('root');

if (!root) {
  throw new Error('Root element not found');
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { networkMode: 'always', refetchOnReconnect: true },
    mutations: { networkMode: 'always' },
  },
});

const router = createBrowserRouter([{ path: '*', element: <App /> }]);

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>
);
