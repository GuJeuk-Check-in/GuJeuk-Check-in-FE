import { useSyncExternalStore } from 'react';

interface ExpiredSession {
  isDraftKept: boolean;
}

const listeners = new Set<() => void>();

let expiredSession: ExpiredSession | null = null;

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

const setExpiredSession = (nextSession: ExpiredSession | null) => {
  expiredSession = nextSession;
  listeners.forEach((listener) => listener());
};

export const getExpiredSession = () => expiredSession;

export const expireSession = (session: ExpiredSession) => setExpiredSession(session);

export const resetExpiredSession = () => setExpiredSession(null);

export const useExpiredSession = () => useSyncExternalStore(subscribe, getExpiredSession);
