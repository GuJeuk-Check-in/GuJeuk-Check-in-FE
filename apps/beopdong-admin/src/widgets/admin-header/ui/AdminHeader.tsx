import styled from '@emotion/styled';
import { adminTokens } from '@center/tokens';
import { Sidebar, SidebarBrandImage } from '@center/ui/layout';
import { ExportButton, MenuLink as HeaderLink } from '@center/ui/button';
import { useState } from 'react';
import { Modal, useModal } from '@center/ui/modal';
import { openApiPendingNotice } from '@shared/lib/openApiPendingNotice';
import { Link, matchPath, useLocation } from 'react-router-dom';
import { BeopdongLogo, ExportIcon } from '@shared/assets';
import { ADMIN_NAVIGATION } from '@shared/config/adminNavigation';
import { useExportVisitExcel } from '@features/log/export-excel';
import { useExportUserExcel } from '@features/user/export-excel';
import { ExcelLoadingModal } from './ExcelLoadingModal';
import { ExportModal } from './ExportModal';
import { MemberExportModal } from './MemberExportModal';

const DAILY_PERIOD = '일계';
const toDateString = (date: Date) => {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

const toYearMonthString = (date: Date) => toDateString(date).slice(0, 7);

const GUESTBOOK_EXPORT_LABEL = '방명록 엑셀 추출';
const MEMBER_EXPORT_LABEL = '회원 정보 엑셀 추출';

export const AdminHeader = () => {
  const { pathname } = useLocation();
  const [exportTitle, setExportTitle] = useState<string | null>(null);
  const notice = useModal();
  const { mutate: exportVisitExcel, isPending: isVisitExporting } = useExportVisitExcel();
  const { mutate: exportUserExcel, isPending: isUserExporting } = useExportUserExcel();
  const isMenuPath = ADMIN_NAVIGATION.some(({ path }) => Boolean(matchPath(path, pathname)));

  return (
    <>
    <SidebarLayout
      brand={
        <BrandLink to="/log" aria-label="법동청소년문화센터 방명록 조회">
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
                  <MenuLink to={item.path} aria-current={isCurrent ? 'page' : undefined}>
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
          onConfirm={(period) => {
            setExportTitle(null);
            if (period !== DAILY_PERIOD) {
              openApiPendingNotice(notice, `${exportTitle}(${period})`, '엑셀 파일은 아직 내려받을 수 없습니다.');
              return;
            }
            exportVisitExcel(toDateString(new Date()), {
              onError: (error) =>
                notice.openModal({
                  title: '엑셀 다운로드에 실패했습니다.',
                  subtitle: error.message,
                  buttons: [{ label: '확인', onClick: notice.closeModal }],
                }),
            });
          }}
        />
      )}
      {exportTitle === MEMBER_EXPORT_LABEL && (
        <MemberExportModal
          onClose={() => setExportTitle(null)}
          onConfirm={() => {
            setExportTitle(null);
            exportUserExcel(toYearMonthString(new Date()), {
              onError: (error) =>
                notice.openModal({
                  title: '엑셀 다운로드에 실패했습니다.',
                  subtitle: error.message,
                  buttons: [{ label: '확인', onClick: notice.closeModal }],
                }),
            });
          }}
        />
      )}
      {(isVisitExporting || isUserExporting) && <ExcelLoadingModal />}
      <Modal isOpen={notice.isOpen} config={notice.config} onClose={notice.closeModal} />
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
