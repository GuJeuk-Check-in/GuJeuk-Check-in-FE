import { useEffect, useRef } from 'react';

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
      commitIfChanged.current();
      return undefined;
    }

    const timer = setTimeout(() => commitIfChanged.current(), COMMIT_DELAY_MS);

    return () => clearTimeout(timer);
  }, [open, draft]);

  const markChanged = () => {
    changed.current = true;
  };

  return markChanged;
};
