import styled from '@emotion/styled';
import { adminTokens } from '@center/tokens';
import { TileContainer, TileDeleteIcon, TileLabel } from '@center/ui/card';
import { IoClose } from 'react-icons/io5';
import { MdAdd, MdEdit, MdLock } from 'react-icons/md';
import { Shimmer, SKELETON_COLORS } from '@shared/ui';
import { purposeGridColumns } from './purposeGridColumns';

const TILE_COUNT = 9;
const LOCKED_TILE_COUNT = 3;

const renderTileContent = (index: number) => {
  if (index === 0) return <AddIcon size="3rem" />;

  if (index <= LOCKED_TILE_COUNT) {
    return (
      <TileLabel>
        <Name />
        <MdLock size="1.25rem" />
      </TileLabel>
    );
  }

  return (
    <>
      <DeleteIcon as="span" isDeleting={false}>
        <IoClose size="1.25rem" />
      </DeleteIcon>
      <TileLabel>
        <Name />
        <EditIcon size="1.125rem" />
      </TileLabel>
    </>
  );
};

export const PurposeBoardLoading = () => (
  <>
    <Status role="status">이용대장 목록 불러오는 중</Status>
    <Grid aria-hidden="true">
      {Array.from({ length: TILE_COUNT }, (_, index) => (
        <Tile key={index} isDisabled={false}>
          {renderTileContent(index)}
        </Tile>
      ))}
    </Grid>
  </>
);

const Status = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
`;

const Grid = styled.div`
  display: grid;
  grid-auto-rows: 9rem;
  gap: 1.5rem;
  width: 100%;
  max-width: 75rem;
  ${purposeGridColumns};
`;

const Tile = styled(TileContainer)`
  box-shadow: 0 0.1875rem 0.25rem rgba(0, 0, 0, 0.2);
  user-select: none;
`;

const AddIcon = styled(MdAdd)`
  color: ${({ theme }) => adminTokens(theme).colors.primary};
`;

const Name = styled(Shimmer)`
  width: 6rem;
  height: 2.25rem;
  background-color: ${SKELETON_COLORS.dark};
`;

const DeleteIcon = styled(TileDeleteIcon)`
  display: inline-flex;
  padding: 0.25rem;
  cursor: default;
`;

const EditIcon = styled(MdEdit)`
  color: #666666;
`;
