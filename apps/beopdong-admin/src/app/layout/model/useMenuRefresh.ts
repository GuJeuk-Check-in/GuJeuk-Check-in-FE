import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'react-router-dom';

export const useMenuRefresh = () => {
  const queryClient = useQueryClient();
  const { key, state } = useLocation();
  const [requestedKey, setRequestedKey] = useState('');
  const [refreshKey, setRefreshKey] = useState('');

  if (state?.refreshFromMenu && key !== requestedKey) setRequestedKey(key);

  useEffect(() => {
    if (requestedKey === refreshKey) return;
    queryClient.removeQueries();
    setRefreshKey(requestedKey);
  }, [queryClient, requestedKey, refreshKey]);

  return { refreshKey, isRefreshing: requestedKey !== refreshKey };
};
