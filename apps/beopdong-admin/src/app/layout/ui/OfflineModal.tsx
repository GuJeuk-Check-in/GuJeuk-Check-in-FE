import { useEffect, useState } from 'react';
import { useTheme } from '@emotion/react';
import { useQueryClient } from '@tanstack/react-query';
import { LuWifiOff } from 'react-icons/lu';

import { adminTokens } from '@center/tokens';
import { useIsOnline } from '@shared/lib/useIsOnline';

import { ConfirmModal } from '@shared/ui/ConfirmModal';

const RETRY_DELAY_MS = 600;

export const OfflineModal = () => {
  const isOnline = useIsOnline();
  const queryClient = useQueryClient();
  const { colors } = adminTokens(useTheme());

  const [isRetrying, setIsRetrying] = useState(false);

  useEffect(() => {
    if (!isRetrying) return;

    const timer = window.setTimeout(() => setIsRetrying(false), RETRY_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [isRetrying]);

  const isOpen = !isOnline && !isRetrying;

  const handleRetry = () => {
    setIsRetrying(true);
    void queryClient.refetchQueries({ type: 'active' });
  };

  return (
    <ConfirmModal
      isOpen={isOpen}
      closeOnEscape={false}
      config={{
        icon: <LuWifiOff />,
        title: '네트워크 송신이 불안정 합니다',
        subtitle: '연결을 확인한 뒤 다시 시도해주세요',
        theme: 'warning',
        buttons: [{ label: '다시하기', variant: 'primary', bgColor: colors.error, onClick: handleRetry }],
      }}
    />
  );
};
