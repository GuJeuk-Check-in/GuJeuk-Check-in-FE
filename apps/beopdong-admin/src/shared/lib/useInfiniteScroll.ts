import { useEffect, useRef } from 'react';

export const useInfiniteScroll = (enabled: boolean, onLoadMore?: () => void) => {
  const targetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = targetRef.current;
    if (!target || !enabled) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) onLoadMore?.();
    });
    observer.observe(target);

    return () => observer.disconnect();
  }, [enabled, onLoadMore]);

  return targetRef;
};
