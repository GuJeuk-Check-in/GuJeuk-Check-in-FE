import { adminTokens } from '@center/tokens';
import { useDialogBehavior } from '@center/ui/modal';
import styled from '@emotion/styled';
import { useId } from 'react';
import { LuLoader } from 'react-icons/lu';

export const ExcelLoadingModal = () => {
  const { contentRef, handleKeyDown } = useDialogBehavior({});
  const titleId = useId();
  const descriptionId = useId();

  return (
    <Overlay>
      <Content
        ref={contentRef}
        role="dialog"
        aria-modal="true"
        aria-busy="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
      >
        <Title id={titleId}>엑셀 파일 준비 중</Title>
        <Description id={descriptionId}>잠시만 기다려 주세요</Description>
        <Spinner size="2.5rem" aria-hidden="true" />
      </Content>
    </Overlay>
  );
};

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.15);
`;

const Content = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
  width: min(90%, 24rem);
  padding: 2.25rem 2rem;
  border-radius: 1rem;
  background-color: ${({ theme }) => adminTokens(theme).colors.white};
  box-shadow: 0 0.25rem 1rem rgba(0, 0, 0, 0.15);
  text-align: center;

  &:focus {
    outline: none;
  }
`;

const Title = styled.h2`
  margin: 0 0 0.5rem;
  color: ${({ theme }) => adminTokens(theme).colors.primary};
  font-size: 1.375rem;
  font-weight: bold;
`;

const Description = styled.p`
  margin: 0 0 1rem;
  color: ${({ theme }) => adminTokens(theme).colors.secondaryText};
  font-size: 0.875rem;
`;

const Spinner = styled(LuLoader)`
  color: #000000;
  animation: spin 1s steps(8) infinite;

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;
