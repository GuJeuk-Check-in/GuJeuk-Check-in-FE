import { useLayoutEffect, useRef, useState } from 'react';
import styled from '@emotion/styled';
import { SpinnerMessage } from '../SpinnerMessage';

interface LoadingOverlayProps {
  readonly label: string;
}

export const LoadingOverlay = ({ label }: LoadingOverlayProps) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);

  useLayoutEffect(() => {
    const measure = () => setOffset(overlayRef.current?.parentElement?.getBoundingClientRect().top ?? 0);

    measure();
    const frame = requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', measure);
    };
  }, []);

  return (
    <Overlay ref={overlayRef} style={{ top: -offset }}>
      <SpinnerMessage label={label} />
    </Overlay>
  );
};

const Overlay = styled.div`
  position: absolute;
  left: 0;
  right: 0;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
`;
