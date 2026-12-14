import { useSyncExternalStore } from 'react';

const subscribeConnection = (onChange: () => void) => {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);

  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
};

export const useIsOnline = () => useSyncExternalStore(subscribeConnection, () => navigator.onLine);
