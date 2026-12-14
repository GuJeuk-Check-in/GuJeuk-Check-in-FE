import { useCallback, useEffect, useRef } from 'react';

const COMMIT_DELAY_MS = 500;

export const useDelayedCommit = (open: boolean, draft: object, commit: () => void) => {
  const changed = useRef(false);
  const commitIfChanged = useRef(() => {});

  commitIfChanged.current = () => {
    if (!changed.current) return;

    changed.current = false;
    commit();
  };

  useEffect(() => {
    if (!open) {
      changed.current = false;
      return undefined;
    }

    const timer = setTimeout(() => commitIfChanged.current(), COMMIT_DELAY_MS);

    return () => clearTimeout(timer);
  }, [open, draft]);

  const markChanged = useCallback(() => {
    changed.current = true;
  }, []);

  const commitNow = useCallback(() => commitIfChanged.current(), []);

  return { markChanged, commitNow };
};
