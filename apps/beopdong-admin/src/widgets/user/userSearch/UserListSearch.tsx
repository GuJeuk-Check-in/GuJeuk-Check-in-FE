import type { ReactNode } from 'react';
import { UserListLayout } from '@center/ui/search';
import { UserInformationCard, type User } from '@entities/user';
import { useDeleteUser } from '@features/user/delete-user';
import { ConfirmModal } from '@shared/ui/ConfirmModal';
import { NoticeModal } from '@shared/ui/NoticeModal';

interface UserListWithSearchProps {
  users: readonly User[];
  searchName: string;
  onSearchChange: (name: string) => void;
  totalCount?: number;
  resultCount: number;
  listStatus?: ReactNode;
  isLoading: boolean;
}

export const UserListWithSearch = ({
  users, searchName, onSearchChange, totalCount, resultCount, listStatus, isLoading,
}: UserListWithSearchProps) => {
  const name = searchName.trim();
  const { modal, confirmModal, handleDelete } = useDeleteUser();

  return (
    <>
      <UserListLayout
        totalCount={totalCount}
        searchName={searchName}
        searchPlaceholder={isLoading ? '' : '회원 검색'}
        variant="compact"
        resultCount={resultCount}
        showResultFooter
        onSearchChange={onSearchChange}
        onClearSearch={() => onSearchChange('')}
        listStatus={listStatus}
        emptyText={name
          ? `"${name}"에 해당하는 회원이 없습니다.`
          : '이 페이지에 표시할 회원이 없습니다.'}
      >
        {users.map((user) => <UserInformationCard key={user.id} user={user} onDelete={handleDelete} />)}
      </UserListLayout>
      <NoticeModal isOpen={modal.isOpen} config={modal.config} onClose={modal.closeModal} />
      <ConfirmModal isOpen={confirmModal.isOpen} config={confirmModal.config} onClose={confirmModal.closeModal} />
    </>
  );
};
