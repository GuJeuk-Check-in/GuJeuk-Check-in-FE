import { useEffect, useState, useSyncExternalStore } from 'react';
import { useTheme } from '@emotion/react';
import { matchPath, useLocation, useNavigate } from 'react-router-dom';
import { LuWifiOff } from 'react-icons/lu';
import { adminTokens } from '@center/tokens';
import { ConfirmModal } from '@shared/ui/ConfirmModal';

const subscribeConnection = (onChange: () => void) => {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);
  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
};

const getListPath = (pathname: string) => {
  if (matchPath('/organ/user/*', pathname)) return '/organ/user/all';
  if (matchPath('/usage/history/*', pathname)) return '/usage/history';
  return '/log';
};

export const OfflineModal = () => {
  const isOnline = useSyncExternalStore(subscribeConnection, () => navigator.onLine);
  const [isDismissed, setIsDismissed] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { colors } = adminTokens(useTheme());

  useEffect(() => {
    if (isOnline) setIsDismissed(false);
  }, [isOnline]);

  const dismiss = () => setIsDismissed(true);

  return (
    <ConfirmModal
      isOpen={!isOnline && !isDismissed}
      onClose={dismiss}
      config={{
        icon: <LuWifiOff />,
        title: '오프라인 상태 입니다',
        subtitle: '와이파이를 재연결 해주세요',
        theme: 'warning',
        buttons: [
          {
            label: '목록으로',
            variant: 'primary',
            bgColor: colors.error,
            onClick: () => {
              dismiss();
              const listPath = getListPath(pathname);
              if (listPath !== pathname) navigate(listPath);
            },
          },
        ],
      }}
    />
  );
};
