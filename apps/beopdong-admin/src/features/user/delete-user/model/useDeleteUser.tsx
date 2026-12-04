import { useQueryClient } from '@tanstack/react-query';
import { userListQueryKey, userSearchQueryKey } from '@entities/user';
import { useConfirmDelete } from '@shared/lib/useConfirmDelete';

const MESSAGES = {
  title: (name: string) => `정말 ${name}님을 삭제하시겠나요?`,
  subtitle: '삭제된 회원은 복구할 수 없습니다.',
  pendingSubtitle: '현재 회원은 삭제되지 않았습니다.',
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();

  return useConfirmDelete(MESSAGES, {
    alreadyDeleted: {
      title: '회원을 찾을 수 없습니다',
      subtitle: '목록으로 돌아가 최신 기록을 확인해주세요',
      confirmLabel: '목록으로',
      onConfirm: () => {
        void queryClient.invalidateQueries({ queryKey: userListQueryKey });
        void queryClient.invalidateQueries({ queryKey: userSearchQueryKey });
      },
    },
  });
};
