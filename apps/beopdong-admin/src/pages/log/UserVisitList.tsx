import { UserVisitListFeature, useCheckOutVisitMutation, useDeleteVisitMutation, useUserVisitList } from '@features/log/visit-list';

const UserVisitList = () => {
  const { data, isLoading, isError, error, errorUpdatedAt, refetch, hasNextPage, isFetchingNextPage, isFetchNextPageError, isFetching, fetchNextPage } =
    useUserVisitList();
  const { mutateAsync: deleteVisit } = useDeleteVisitMutation();
  const { mutateAsync: checkOutVisit } = useCheckOutVisitMutation();

  return (
    <UserVisitListFeature
      visits={data?.visits}
      isLoading={isLoading}
      hasNextPage={hasNextPage}
      isFetchingNextPage={isFetchingNextPage}
      isFetchNextPageError={isFetchNextPageError}
      isRefreshing={isFetching}
      onLoadMore={() => void fetchNextPage()}
      isError={isError}
      error={error}
      failedAt={errorUpdatedAt}
      onRetry={() => void refetch()}
      onDelete={deleteVisit}
      onCheckOut={checkOutVisit}
    />
  );
};

export default UserVisitList;
