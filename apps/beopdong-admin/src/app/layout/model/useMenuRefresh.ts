import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'react-router-dom';

const CLEAR_CACHE_PATHS: readonly string[] = ['/log', '/usage/current', '/usage/history', '/organ/user/all', '/purpose/all'];

export const useMenuRefresh = () => {
  const queryClient = useQueryClient();
  const { key, state, pathname } = useLocation();
  const [requestedKey, setRequestedKey] = useState('');
  const [refreshKey, setRefreshKey] = useState('');

  if (state?.refreshFromMenu && key !== requestedKey) setRequestedKey(key);

  useEffect(() => {
    if (requestedKey === refreshKey) return;

    if (CLEAR_CACHE_PATHS.includes(pathname)) queryClient.removeQueries();
    else void queryClient.invalidateQueries();

    setRefreshKey(requestedKey);
  }, [queryClient, requestedKey, refreshKey, pathname]);

  return { refreshKey, isRefreshing: requestedKey !== refreshKey };
};
