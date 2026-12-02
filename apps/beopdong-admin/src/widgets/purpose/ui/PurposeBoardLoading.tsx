import { useLayoutEffect, useRef, useState } from 'react';
import styled from '@emotion/styled';
import { adminTokens } from '@center/tokens';
import { TileContainer } from '@center/ui/card';
import { MdAdd } from 'react-icons/md';
import { SpinnerMessage } from '@shared/ui';

const TILE_COUNT = 9;

export const PurposeBoardLoading = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(0);

  useLayoutEffect(() => {
    const measure = () => setTop(containerRef.current?.getBoundingClientRect().top ?? 0);

    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  return (
    <Container ref={containerRef}>
      <Grid aria-hidden="true">
        {Array.from({ length: TILE_COUNT }, (_, index) => (
          <Tile key={index} isDisabled={false}>
            {index === 0 && <AddIcon size="3rem" />}
          </Tile>
        ))}
      </Grid>
      <Overlay style={{ top: -top }}>
        <SpinnerMessage label="목록 불러오는 중" />
      </Overlay>
    </Container>
  );
};

const Container = styled.div`
  position: relative;
  width: 100%;
  max-width: 75rem;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-auto-rows: 9rem;
  gap: 1.5rem;

  @media (max-width: 62rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 40rem) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const Tile = styled(TileContainer)`
  box-shadow: 0 0.1875rem 0.25rem rgba(0, 0, 0, 0.2);
`;

const AddIcon = styled(MdAdd)`
  color: ${({ theme }) => adminTokens(theme).colors.primary};
`;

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
