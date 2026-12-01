import { UserVisitListFeature, useCheckOutVisitMutation, useDeleteVisitMutation, useInfiniteUserVisitList } from '@features/log/visit-list';

const UserVisitList = () => {
  const { data, isLoading, isFetching, isError, error, errorUpdatedAt, hasNextPage, fetchNextPage, refetch } = useInfiniteUserVisitList();
  const { mutateAsync: deleteVisit } = useDeleteVisitMutation();
  const { mutateAsync: checkOutVisit } = useCheckOutVisitMutation();

  return (
    <UserVisitListFeature
      visits={data?.pages.flatMap((page) => page.visits)}
      isLoading={isLoading}
      isFetching={isFetching}
      isLast={!hasNextPage}
      isError={isError}
      error={error}
      failedAt={errorUpdatedAt}
      onLoadMore={() => {
        if (!isFetching) void fetchNextPage();
      }}
      onRetry={() => void refetch()}
      onDelete={deleteVisit}
      onCheckOut={checkOutVisit}
    />
  );
};

export default UserVisitList;
