import type { ReactNode } from 'react';
import { UserListLayout } from '@center/ui/search';
import { UserInformationCard, type User } from '@entities/user';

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
  return (
    <UserListLayout
      totalCount={totalCount}
      searchName={searchName}
      searchPlaceholder={isLoading ? '' : '회원 검색'}
      variant="compact"
      resultCount={resultCount}
      showInlineSearchResult={false}
      onSearchChange={onSearchChange}
      onClearSearch={() => onSearchChange('')}
      listStatus={listStatus}
      emptyText="이 페이지에 표시할 회원이 없습니다."
    >
      {users.map((user) => <UserInformationCard key={user.id} user={user} />)}
    </UserListLayout>
  );
};
