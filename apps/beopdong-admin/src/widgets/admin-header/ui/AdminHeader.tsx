import styled from '@emotion/styled';
import { adminTokens } from '@center/tokens';
import { Sidebar, SidebarBrandImage } from '@center/ui/layout';
import { ExportButton, MenuLink as HeaderLink } from '@center/ui/button';
import { useState } from 'react';
import { useModal } from '@center/ui/modal';
import { Link, matchPath, useLocation } from 'react-router-dom';
import { BeopdongLogo, ExportIcon } from '@shared/assets';
import { ADMIN_NAVIGATION, MENU_REFRESH_STATE } from '@shared/config/adminNavigation';
import type { VisitExcelRequest } from '@entities/log';
import { useExportVisitExcel } from '@features/log/export-excel';
import { useExportUserExcel } from '@features/user/export-excel';
import { ExcelLoadingModal } from './ExcelLoadingModal';
import { ExportModal, type ExportPeriod } from './ExportModal';
import { MemberExportModal } from './MemberExportModal';
import { openFailureNotice } from '@shared/lib/openFailureNotice';
import { NoExportDataError } from '@shared/lib/assertExportHasData';
import { NoticeModal } from '@shared/ui/NoticeModal';
import { ConfirmModal } from '@shared/ui/ConfirmModal';
import { FailureIcon } from '@shared/ui/FailureIcon';
import { useConfirmModal } from '@shared/lib/useConfirmModal';

const toVisitExcelRequest = (period: ExportPeriod, selectedDate: string): VisitExcelRequest => {
  switch (period) {
    case '일계':
      return { period: 'day', date: selectedDate };
    case '월계':
      return { period: 'month', yearMonth: selectedDate.slice(0, 7) };
    case '상반기':
      return { period: 'half', year: selectedDate.slice(0, 4), half: 1 };
    case '하반기':
      return { period: 'half', year: selectedDate.slice(0, 4), half: 2 };
  }
};

const GUESTBOOK_EXPORT_LABEL = '방명록 엑셀 추출';
const MEMBER_EXPORT_LABEL = '회원 정보 엑셀 추출';
const NO_DATA_TITLE = '데이터가 존재하지 않습니다';
const NO_DATA_SUBTITLE = '다운로드 하시겠습니까?';

export const AdminHeader = () => {
  const { pathname } = useLocation();
  const [exportTitle, setExportTitle] = useState<string | null>(null);
  const notice = useModal();
  const { confirmModal, openConfirm } = useConfirmModal();
  const { mutate: exportVisitExcel, isPending: isVisitExporting } = useExportVisitExcel();
  const { mutate: exportUserExcel, isPending: isUserExporting } = useExportUserExcel();
  const isMenuPath = ADMIN_NAVIGATION.some(({ path }) => Boolean(matchPath(path, pathname)));

  const showExportError = (title: string) => (error: Error) => {
    if (error instanceof NoExportDataError) {
      openConfirm({
        icon: <FailureIcon />,
        title: NO_DATA_TITLE,
        subtitle: NO_DATA_SUBTITLE,
        cancelLabel: '아니오',
        onConfirm: error.download,
      });
      return;
    }

    openFailureNotice(notice, { title, subtitle: error.message, confirmLabel: '예' });
  };

  return (
    <>
    <SidebarLayout
      brand={
        <BrandLink to="/log" state={MENU_REFRESH_STATE} aria-label="법동청소년문화센터 방명록 조회">
          <BrandImage src={BeopdongLogo} width={465} height={73} alt="법동청소년문화센터" />
        </BrandLink>
      }
      navigation={
        <>
          <MenuList aria-label="관리자 메뉴">
            {ADMIN_NAVIGATION.map((item) => {
              const isCurrent = Boolean(matchPath(item.path, pathname)) ||
                ('detailPath' in item && !isMenuPath && Boolean(matchPath(item.detailPath, pathname)));

              return (
                <li key={item.path}>
                  <MenuLink to={item.path} state={MENU_REFRESH_STATE} aria-current={isCurrent ? 'page' : undefined}>
                    {item.label}
                  </MenuLink>
                </li>
              );
            })}
          </MenuList>
          <ExportActions aria-label="엑셀 내보내기">
            {[GUESTBOOK_EXPORT_LABEL, MEMBER_EXPORT_LABEL].map((label) => (
              <SidebarExportButton
                key={label}
                label={label}
                onClick={() => setExportTitle(label)}
                icon={<img src={ExportIcon} width={32} height={32} alt="" />}
              />
            ))}
          </ExportActions>
        </>
      }
    />
      {exportTitle === GUESTBOOK_EXPORT_LABEL && (
        <ExportModal
          title={exportTitle}
          onClose={() => setExportTitle(null)}
          onConfirm={(period, date) => {
            setExportTitle(null);
            exportVisitExcel(toVisitExcelRequest(period, date), { onError: showExportError('방명록을 추출하지 못했어요') });
          }}
        />
      )}
      {exportTitle === MEMBER_EXPORT_LABEL && (
        <MemberExportModal
          onClose={() => setExportTitle(null)}
          onConfirm={(yearMonth) => {
            setExportTitle(null);
            exportUserExcel(yearMonth, { onError: showExportError('회원 정보를 추출하지 못했어요') });
          }}
        />
      )}
      {(isVisitExporting || isUserExporting) && <ExcelLoadingModal />}
      <NoticeModal isOpen={notice.isOpen} config={notice.config} onClose={notice.closeModal} />
      <ConfirmModal isOpen={confirmModal.isOpen} config={confirmModal.config} onClose={confirmModal.closeModal} />
    </>
  );
};

const SidebarLayout = styled(Sidebar)`
  padding-bottom: 2.5rem;

  > nav {
    width: auto;
    max-width: calc(100% - 2rem);
    gap: 2rem;
    overflow: visible;
    flex-shrink: 0;
  }

  @media (max-width: 48rem) {
    position: static;
    width: 100%;
    min-width: 0;
    height: auto;
    overflow: visible;
    padding: 1.5rem 1rem;

    > nav {
      width: 100%;
      max-width: none;
      margin: 0;
    }
  }
`;

const BrandLink = styled(Link)`
  display: flex;
  justify-content: center;
  flex-shrink: 0;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => adminTokens(theme).colors.primaryDark};
    outline-offset: -4px;
  }

  @media (max-width: 48rem) {
    justify-content: flex-start;
    padding: 0;
    margin-bottom: 1.5rem;
  }
`;

const BrandImage = styled(SidebarBrandImage)`
  @media (max-width: 48rem) {
    margin: 0;
  }
`;

const MenuList = styled.ul`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2rem;
  padding: 0;
  margin: 0;
  list-style: none;

  @media (max-width: 48rem) {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0;
    padding: 0;
  }
`;

const MenuLink = styled(HeaderLink.withComponent(Link))`
  &[aria-current='page'] {
    color: ${({ theme }) => adminTokens(theme).colors.primaryDark};
    font-weight: 700;
  }

  &:hover {
    color: ${({ theme }) => adminTokens(theme).colors.primaryDark};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => adminTokens(theme).colors.primaryDark};
    outline-offset: -2px;
  }

  @media (max-width: 48rem) {
    width: 100%;
    min-height: 3.5rem;
    text-align: left;
    overflow-wrap: anywhere;
  }
`;

const ExportActions = styled.div`
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 2rem;
  width: 100%;
  margin-top: auto;
  padding: 0 1rem;

  @media (max-width: 48rem) {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
    padding: 0;
  }
`;

const SidebarExportButton = styled(ExportButton)`
  width: 100%;
  min-width: 0;
  padding-inline: 0.75rem;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    transform: none;
  }
`;
