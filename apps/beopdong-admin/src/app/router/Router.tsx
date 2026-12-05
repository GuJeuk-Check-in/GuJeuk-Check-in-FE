import { Suspense, lazy, useEffect } from 'react';
import { Navigate, Routes, Route } from 'react-router-dom';
import styled from '@emotion/styled';
import { AppLayout } from '@app/layout';
import { LoadingDots } from '@shared/ui';
import { RequireAuth } from './RequireAuth';

const loadUserVisitList = () => import('@pages/log/UserVisitList');
const loadUserDetail = () => import('@pages/log/UserDetail');
const loadUserDetailView = () => import('@pages/log/UserDetailView');
const loadPurposeCustom = () => import('@pages/purpose/PurposeCustom');
const loadUserInformation = () => import('@pages/user/UserInformation');
const loadUserDetailPage = () => import('@pages/user/UserDetailPage');
const loadCurrentUsage = () => import('@pages/usage/CurrentUsage');
const loadUsageHistory = () => import('@pages/usage/UsageHistory');
const loadUsageHistoryDetail = () => import('@pages/usage/UsageHistoryDetail');

const OrganLogin = lazy(() => import('@pages/auth/OrganLogin'));
const OrganChange = lazy(() => import('@pages/auth/OrganChange'));
const UserVisitList = lazy(loadUserVisitList);
const UserDetail = lazy(loadUserDetail);
const UserDetailView = lazy(loadUserDetailView);
const PurposeCustom = lazy(loadPurposeCustom);
const UserInformation = lazy(loadUserInformation);
const UserDetailPage = lazy(loadUserDetailPage);
const CurrentUsage = lazy(loadCurrentUsage);
const UsageHistory = lazy(loadUsageHistory);
const UsageHistoryDetail = lazy(loadUsageHistoryDetail);

const PAGE_LOADERS = [
  loadUserVisitList,
  loadUserDetail,
  loadUserDetailView,
  loadPurposeCustom,
  loadUserInformation,
  loadUserDetailPage,
  loadCurrentUsage,
  loadUsageHistory,
  loadUsageHistoryDetail,
];

export const Router = () => {
  useEffect(() => {
    PAGE_LOADERS.forEach((load) => void load().catch(() => undefined));
  }, []);

  return (
    <Suspense
      fallback={
        <RouteFallback aria-live="polite" role="status">
          <RouteFallbackBox>
            <p>
              페이지를 불러오는 중
              <LoadingDots />
            </p>
            <p>잠시만 기다려주세요...</p>
          </RouteFallbackBox>
        </RouteFallback>
      }
    >
      <Routes>
        <Route path="/organ/login" element={<OrganLogin />} />
        <Route path="/organ/change" element={<OrganChange />} />
        <Route element={<RequireAuth />}>
          <Route element={<AppLayout />}>
            <Route path="/log" element={<UserVisitList />} />
            <Route path="/log/create" element={<UserDetail />} />
            <Route path="/log/:logId" element={<UserDetailView />} />
            <Route path="/usage/current" element={<CurrentUsage />} />
            <Route path="/usage/history" element={<UsageHistory />} />
            <Route path="/usage/history/:historyId" element={<UsageHistoryDetail />} />
            <Route path="/organ/user/all" element={<UserInformation />} />
            <Route path="/organ/user/:userId" element={<UserDetailPage />} />
            <Route path="/purpose/all" element={<PurposeCustom />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/organ/login" replace />} />
      </Routes>
    </Suspense>
  );
};

const RouteFallback = styled.div`
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.7);
`;

const RouteFallbackBox = styled.div`
  border-radius: 0.625rem;
  background: rgba(255, 255, 255, 0.3);
  color: #ffffff;
  padding: 1.875rem 3.125rem;
  text-align: center;
`;
