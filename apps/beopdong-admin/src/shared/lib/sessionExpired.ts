import { useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();

let isExpired = false;

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

const getSnapshot = () => isExpired;

export const expireSession = () => {
  isExpired = true;
  listeners.forEach((listener) => listener());
};

export const useIsSessionExpired = () => useSyncExternalStore(subscribe, getSnapshot);
