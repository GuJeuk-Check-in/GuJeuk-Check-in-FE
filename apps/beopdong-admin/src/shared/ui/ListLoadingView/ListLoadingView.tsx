import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import styled from '@emotion/styled';
import { SpinnerMessage } from '../SpinnerMessage';

const FALLBACK_COUNT = 5;

interface ListLoadingViewProps {
  readonly skeleton: ReactNode;
  readonly gap?: string;
  readonly label?: string;
}

export const ListLoadingView = ({ skeleton, gap = '1.25rem', label = '목록 불러오는 중' }: ListLoadingViewProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [fill, setFill] = useState({ count: FALLBACK_COUNT, height: 0, bleed: 0 });

  useLayoutEffect(() => {
    const measure = () => {
      const container = containerRef.current;
      const list = listRef.current;
      const card = list?.firstElementChild;
      if (!container || !list || !card) return;

      const page = container.closest('main');
      const bottomPadding = page ? parseFloat(getComputedStyle(page).paddingBottom) || 0 : 0;
      const height = Math.max(window.innerHeight - container.getBoundingClientRect().top, 0);
      const gapSize = parseFloat(getComputedStyle(list).rowGap) || 0;
      const cardHeight = card.getBoundingClientRect().height;
      const count = cardHeight > 0 ? Math.max(Math.ceil((height + gapSize) / (cardHeight + gapSize)), 1) : FALLBACK_COUNT;
      setFill((previous) =>
        previous.count === count && previous.height === height && previous.bleed === bottomPadding
          ? previous
          : { count, height, bleed: bottomPadding },
      );
    };

    measure();
    const frame = requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', measure);
    };
  }, []);

  return (
    <Container ref={containerRef} style={{ height: fill.height || undefined, marginBottom: -fill.bleed }}>
      <Skeletons ref={listRef} style={{ gap }}>
        {Array.from({ length: fill.count }, (_, index) => (
          <div key={index}>{skeleton}</div>
        ))}
      </Skeletons>
      <Overlay style={{ top: fill.height ? fill.height - window.innerHeight : undefined }}>
        <SpinnerMessage label={label} />
      </Overlay>
    </Container>
  );
};

const Container = styled.div`
  position: relative;
  width: 100%;
  overflow: hidden;
`;

const Skeletons = styled.div`
  display: flex;
  flex-direction: column;
`;

const Overlay = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
`;
