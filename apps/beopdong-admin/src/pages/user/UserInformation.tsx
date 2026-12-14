import type { ReactNode } from 'react';
import styled from '@emotion/styled';
import { adminTokens, ColorData } from '@center/tokens';
import { EmptyView } from '@center/ui/feedback';
import { useUserList, UserInformationCardSkeleton } from '@entities/user';
import { useSearchUser } from '@features/user/user-search';
import { UserListWithSearch } from '@widgets/user';
import { uniqueById } from '@shared/lib/uniqueById';
import { useInfiniteScroll } from '@shared/lib/useInfiniteScroll';
import { ListLoadingView, NextPageLoading, PageTitle } from '@shared/ui';
import { LoadFailureModal } from '@shared/ui/LoadFailureModal';

const UserInformation = () => {
  const userList = useUserList();
  const { searchName, setSearchName, isSearching, query: userSearch } = useSearchUser();
  const { hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage } = userList;
  const listTotalCount = userList.data?.pages[0]?.totalCount;
  const searchTotalCount = userSearch.data?.totalCount;

  const activeQuery = isSearching ? userSearch : userList;
  const listedUsers = uniqueById(userList.data?.pages.flatMap((page) => page.slice.content) ?? []);
  const users = (isSearching ? userSearch.data?.content : listedUsers) ?? [];
  const isLoading = activeQuery.isPending;
  const isNextPageFailed = !isSearching && isFetchNextPageError;
  const hasNoUsers = !isSearching && !isLoading && !activeQuery.isError && listTotalCount === 0;
  const hasNoResults = isSearching && !isLoading && !activeQuery.isError && searchTotalCount === 0;
  const totalCount = isSearching ? searchTotalCount : listTotalCount;
  let listStatus: ReactNode = null;
  if (isLoading) {
    listStatus = <ListLoadingView skeleton={<UserInformationCardSkeleton />} gap="16px" />;
  } else if (activeQuery.isError && !activeQuery.data) {
    listStatus = <></>;
  } else if (hasNoUsers) {
    listStatus = <Empty title="현재 추가된 회원 목록이 없습니다" hint="회원 계정을 추가해주세요" />;
  } else if (hasNoResults) {
    listStatus = <Empty title={`"${searchName.trim()}" 이 존재하지 않습니다`} hint="이름을 확인하고 다시 검색해주세요" />;
  }

  const loadMoreRef = useInfiniteScroll(
    listStatus === null && !isSearching && hasNextPage && !userList.isFetching && !userList.isError,
    fetchNextPage,
  );

  return (
    <Container $fillStatus={listStatus !== null}>
      <Header>
        <PageTitle>회원 목록 조회</PageTitle>
      </Header>
      <UserListWithSearch
        searchName={searchName}
        onSearchChange={setSearchName}
        users={users}
        totalCount={hasNoUsers ? undefined : totalCount}
        resultCount={isSearching ? searchTotalCount ?? 0 : users.length}
        listStatus={listStatus}
        isLoading={isLoading}
      />
      {listStatus === null && !isSearching && (
        <>
          {isFetchingNextPage && (
            <NextPageLoading skeleton={<UserInformationCardSkeleton />} label="회원 더 불러오는 중" gap="16px" />
          )}
          <div ref={loadMoreRef} aria-hidden="true" />
        </>
      )}
      <LoadFailureModal
        title={isSearching ? '회원 검색에 실패했어요' : '회원 목록을 불러오지 못했어요'}
        isError={activeQuery.isError}
        isNextPage={isNextPageFailed}
        error={activeQuery.error}
        failedAt={activeQuery.errorUpdatedAt}
        onRetry={() => void (isNextPageFailed ? fetchNextPage() : activeQuery.refetch())}
      />
    </Container>
  );
};

export default UserInformation;

const Container = styled.section<{ $fillStatus: boolean }>`
  --user-list-count-color: ${({ theme }) => adminTokens(theme).colors.black};
  flex: 1;
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;

  ${({ $fillStatus }) => $fillStatus && `
    > div:last-of-type,
    > div:last-of-type > [aria-label='회원 목록'] {
      flex: 1;
    }
  `}
`;

const Empty = styled(EmptyView)`
  padding-bottom: 8rem;
  overflow-wrap: anywhere;
`;

const Header = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${ColorData.spacing[16]};
  width: min(100%, 80rem);
  margin: 0 auto ${ColorData.spacing[12]};
`;
