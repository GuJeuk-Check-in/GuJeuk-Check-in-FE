import axios from 'axios';
import { apiBaseUrl } from './apiBaseUrl';

export const axiosInstance = axios.create({
  baseURL: apiBaseUrl,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

let unauthorizedHandler: (() => void) | null = null;

export const setUnauthorizedHandler = (handler: (() => void) | null) => {
  unauthorizedHandler = handler;
};

let accessTokenProvider: (() => string | null) | null = null;

export const setAccessTokenProvider = (provider: (() => string | null) | null) => {
  accessTokenProvider = provider;
};

const isSentWithCurrentToken = (authorization: unknown) => {
  const currentToken = accessTokenProvider?.();

  return !currentToken || authorization === `Bearer ${currentToken}`;
};

axiosInstance.interceptors.request.use((config) => {
  const token = accessTokenProvider?.();
  const isLoginRequest = config.url === '/organ' && config.method === 'post';
  if (token && !isLoginRequest) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const isPublicAuthRequest =
      error.config?.url === '/organ' && ['post', 'patch'].includes(error.config?.method);

    const isCurrentSession = isSentWithCurrentToken(error.config?.headers?.Authorization);

    if (error.response?.status === 401 && !isPublicAuthRequest && isCurrentSession) {
      unauthorizedHandler?.();
    }

    return Promise.reject(error);
  }
);
