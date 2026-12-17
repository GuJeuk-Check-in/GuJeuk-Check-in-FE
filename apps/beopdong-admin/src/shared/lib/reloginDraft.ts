import { useEffect, useRef } from 'react';

const RETURN_PATH_KEY = 'beopdong-relogin-path';
const DRAFT_KEY_PREFIX = 'beopdong-relogin-draft:';

const draftGetters = new Map<string, () => unknown>();

const getDraftStorageKey = (key: string) => `${DRAFT_KEY_PREFIX}${key}`;

export const saveForRelogin = (returnPath: string) => {
  try {
    sessionStorage.setItem(RETURN_PATH_KEY, returnPath);

    draftGetters.forEach((getDraft, key) => {
      const draft = getDraft();

      if (draft === null) return;

      sessionStorage.setItem(getDraftStorageKey(key), JSON.stringify(draft));
    });

    return true;
  } catch {
    return false;
  }
};

export const takeReturnPath = () => {
  try {
    const returnPath = sessionStorage.getItem(RETURN_PATH_KEY);

    sessionStorage.removeItem(RETURN_PATH_KEY);

    return returnPath;
  } catch {
    return null;
  }
};

export const readReloginDraft = <T,>(key: string): T | null => {
  try {
    const storedDraft = sessionStorage.getItem(getDraftStorageKey(key));

    if (storedDraft === null) return null;

    return JSON.parse(storedDraft) as T;
  } catch {
    return null;
  }
};

const removeReloginDraft = (key: string) => {
  try {
    sessionStorage.removeItem(getDraftStorageKey(key));
  } catch {
    return;
  }
};

export const useKeepDraftForRelogin = (key: string, draft: unknown) => {
  const draftRef = useRef(draft);

  draftRef.current = draft;

  useEffect(() => {
    removeReloginDraft(key);

    draftGetters.set(key, () => draftRef.current);

    return () => {
      draftGetters.delete(key);
    };
  }, [key]);
};
